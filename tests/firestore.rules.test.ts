import { initializeTestEnvironment, RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, addDoc, getDocs } from "firebase/firestore";
import { describe, beforeAll, afterAll, beforeEach, test, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

describe("Firestore Security Rules", () => {
    let testEnv: RulesTestEnvironment;
    const rulesPath = path.resolve(__dirname, "../firestore.rules");
    const rulesContent = fs.readFileSync(rulesPath, "utf8");

    beforeAll(async () => {
        // Initialisation de l'environnement de test sur le projet 'naaya-landing-page'
        testEnv = await initializeTestEnvironment({
            projectId: "naaya-landing-page",
            firestore: {
                rules: rulesContent,
                host: "127.0.0.1",
                port: 8080,
            },
        });
    });

    afterAll(async () => {
        await testEnv.cleanup();
    });

    beforeEach(async () => {
        await testEnv.clearFirestore();
    });

    // ────────────────────────────────────────────────────────────────────────
    // Tests: Collection /parents
    // ────────────────────────────────────────────────────────────────────────
    describe("Collection /parents", () => {
        test("Un utilisateur anonyme ne peut pas lire ni créer de profil", async () => {
            const context = testEnv.unauthenticatedContext();
            const db = context.firestore();
            
            const docRef = doc(db, "parents", "parent_123");
            await expect(getDoc(docRef)).rejects.toThrow();
            await expect(setDoc(docRef, { firstName: "Marie" })).rejects.toThrow();
        });

        test("Un parent connecté peut lire son propre profil", async () => {
            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            const docRef = doc(db, "parents", "parent_123");
            // Lecture autorisée
            await expect(getDoc(docRef)).resolves.toBeDefined();
        });

        test("Un parent connecté ne peut pas lire le profil d'un autre parent", async () => {
            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            const docRef = doc(db, "parents", "parent_other");
            await expect(getDoc(docRef)).rejects.toThrow();
        });

        test("Un parent connecté peut créer son propre profil avec les clés autorisées", async () => {
            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            const docRef = doc(db, "parents", "parent_123");
            await expect(setDoc(docRef, {
                firstName: "Marie",
                lastName: "Dupont",
                email: "marie.dupont@gmail.com",
                stripeCustomerId: "",
                newsletter: false,
                notifications: false,
                authProvider: "google.com",
                createdAt: new Date() // simulation timestamp
            })).resolves.toBeUndefined();
        });

        test("Un parent ne peut pas modifier un champ système critique (ex: stripeCustomerId)", async () => {
            // Seed initial sécurisé
            await testEnv.withSecurityRulesDisabled(async (context) => {
                const db = context.firestore();
                await setDoc(doc(db, "parents", "parent_123"), {
                    firstName: "Marie",
                    stripeCustomerId: "cus_original",
                    createdAt: new Date()
                });
            });

            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            const docRef = doc(db, "parents", "parent_123");

            // Tenter de modifier stripeCustomerId
            await expect(updateDoc(docRef, {
                stripeCustomerId: "cus_hacked"
            })).rejects.toThrow();
        });
    });

    // ────────────────────────────────────────────────────────────────────────
    // Tests: Collection /orders
    // ────────────────────────────────────────────────────────────────────────
    describe("Collection /orders", () => {
        test("Un parent connecté peut lire son propre document de commande", async () => {
            await testEnv.withSecurityRulesDisabled(async (context) => {
                const db = context.firestore();
                await setDoc(doc(db, "orders", "order_123"), {
                    parentId: "parent_123",
                    status: "paid"
                });
            });

            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            await expect(getDoc(doc(db, "orders", "order_123"))).resolves.toBeDefined();
        });

        test("Un parent ne peut pas lire le document de commande d'un autre", async () => {
            await testEnv.withSecurityRulesDisabled(async (context) => {
                const db = context.firestore();
                await setDoc(doc(db, "orders", "order_123"), {
                    parentId: "parent_other",
                    status: "paid"
                });
            });

            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            await expect(getDoc(doc(db, "orders", "order_123"))).rejects.toThrow();
        });

        test("Toute création de commande directe depuis le client doit être rejetée (Admin SDK uniquement)", async () => {
            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            const docRef = doc(db, "orders", "order_new");
            
            // Écritures directes refusées même si status est "pending"
            await expect(setDoc(docRef, {
                parentId: "parent_123",
                customerEmail: "marie@gmail.com",
                amountTotal: 4900,
                status: "pending",
                shippingAddress: { street: "Rue", city: "Paris", postalCode: "75001", country: "FR" },
                billingAddress: { street: "Rue", city: "Paris", postalCode: "75001", country: "FR" },
                createdAt: new Date()
            })).rejects.toThrow();
        });

        test("Un parent peut mettre à jour la synchronisation de sa boîte avec des valeurs valides", async () => {
            await testEnv.withSecurityRulesDisabled(async (context) => {
                const db = context.firestore();
                await setDoc(doc(db, "parents", "parent_123"), {
                    firstName: "Marie",
                    createdAt: new Date()
                });
            });

            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            const docRef = doc(db, "parents", "parent_123");

            // Mise à jour valide de boxSync
            await expect(updateDoc(docRef, {
                "boxSync.boxName": "Boîte de Marie",
                "boxSync.isOnline": true,
                "boxSync.batteryLevel": 85,
                "boxSync.storageLimit": 30,
                "boxSync.syncedStoryIds": ["story_1", "story_2"]
            })).resolves.toBeUndefined();
        });

        test("Un parent ne peut pas injecter de champs arbitraires inconnus dans son profil (Anti-Bypass)", async () => {
            await testEnv.withSecurityRulesDisabled(async (context) => {
                const db = context.firestore();
                await setDoc(doc(db, "parents", "parent_123"), {
                    firstName: "Marie",
                    createdAt: new Date()
                });
            });

            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            const docRef = doc(db, "parents", "parent_123");

            // Injection d'un champ non autorisé
            await expect(updateDoc(docRef, {
                role: "admin",
                unauthorizedField: "hacked"
            })).rejects.toThrow();
        });
    });

    // ────────────────────────────────────────────────────────────────────────
    // Tests: Collection /Home_stories
    // ────────────────────────────────────────────────────────────────────────
    describe("Collection /Home_stories (Atelier des Histoires)", () => {
        test("Toute écriture cliente directe doit être interdite", async () => {
            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            const storiesCol = collection(db, "Home_stories");
            await expect(addDoc(storiesCol, {
                firstName: "Aby",
                email: "parent@gmail.com",
                theme: "espace",
                culture: "afro",
                source: "landing"
            })).rejects.toThrow();
        });

        test("Un utilisateur classique connecté ne peut pas lire Home_stories", async () => {
            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            const docRef = doc(db, "Home_stories", "story_123");
            await expect(getDoc(docRef)).rejects.toThrow();
        });

        test("Un administrateur authentifié peut lire Home_stories", async () => {
            // Créer un utilisateur avec le claim admin
            const context = testEnv.authenticatedContext("admin_123", { admin: true });
            const db = context.firestore();
            
            const docRef = doc(db, "Home_stories", "story_123");
            await expect(getDoc(docRef)).resolves.toBeDefined();
        });
    });

    // ────────────────────────────────────────────────────────────────────────
    // Tests: Collections d'infrastructure sécurisées
    // ────────────────────────────────────────────────────────────────────────
    describe("Collections techniques bloquées (audio_generations, stripe_events)", () => {
        test("Le client ne peut ni lire ni écrire dans audio_generations", async () => {
            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            const docRef = doc(db, "audio_generations", "gen_123");
            await expect(getDoc(docRef)).rejects.toThrow();
            await expect(setDoc(docRef, { theme: "espace" })).rejects.toThrow();
        });

        test("Le client ne peut ni lire ni écrire dans stripe_events", async () => {
            const context = testEnv.authenticatedContext("parent_123");
            const db = context.firestore();
            
            const docRef = doc(db, "stripe_events", "evt_123");
            await expect(getDoc(docRef)).rejects.toThrow();
            await expect(setDoc(docRef, { type: "checkout" })).rejects.toThrow();
        });
    });
});
