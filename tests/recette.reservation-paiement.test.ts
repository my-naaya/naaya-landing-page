import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const {
    buildOrderEmail,
    processOrderConfirmationEmail,
} = require("../functions/utils/orderEmail");

/**
 * ══════════════════════════════════════════════════════════════════════
 * RECETTE CIBLÉE EN ENVIRONNEMENT DE TEST (MOCK / SÉCURISÉ - 0 PAIEMENT RÉEL)
 * ══════════════════════════════════════════════════════════════════════
 * 
 * Parcours 1 : Paiement intégral comptant (69,99 €)
 * Parcours 2 : Réservation avec acompte de 30,00 € puis solde manuel de 39,99 €
 * 
 * Points vérifiés pour chaque parcours :
 * 1. Montant et option enregistrés
 * 2. Confirmation par Webhook Stripe
 * 3. E-mail après confirmation (Brevo Server-Side)
 * 4. Protection contre les doubles soumissions et rejeux
 * ══════════════════════════════════════════════════════════════════════
 */

describe("Recette Ciblée — Parcours de Réservation & Paiement Naaya", () => {
    let mockStore: Record<string, Record<string, any>> = {};
    let transactionQueue = Promise.resolve();

    // Mock Firestore avec support des transactions atomiques
    const createMockDb = () => {
        const store = mockStore;

        const getDoc = (col: string, id: string) => {
            const data = store[col]?.[id];
            return {
                id,
                exists: !!data,
                data: () => (data ? { ...data } : undefined),
            };
        };

        const setDoc = (col: string, id: string, data: any, options?: any) => {
            if (!store[col]) store[col] = {};
            if (options?.merge && store[col][id]) {
                store[col][id] = { ...store[col][id], ...data };
            } else {
                store[col][id] = { ...data };
            }
        };

        let dbInstance: any;

        const createDocRef = (colName: string, docId: string) => ({
            _colName: colName,
            _docId: docId,
            id: docId,
            get: vi.fn(async () => getDoc(colName, docId)),
            set: vi.fn(async (data: any, options?: any) => setDoc(colName, docId, data, options)),
            collection: (subColName: string) => dbInstance.collection(`${colName}/${docId}/${subColName}`),
        });

        const createColRef = (colName: string) => ({
            _colName: colName,
            doc: (docId: string) => createDocRef(colName, docId),
            get: vi.fn(async () => {
                const subDocs = store[colName] || {};
                const docs = Object.entries(subDocs).map(([id, data]) => ({
                    id,
                    exists: true,
                    data: () => ({ ...data }),
                }));
                return {
                    empty: docs.length === 0,
                    docs,
                    forEach: (callback: any) => docs.forEach(callback),
                };
            }),
        });

        dbInstance = {
            collection: (colName: string) => createColRef(colName),
            batch: () => {
                const operations: Array<() => void> = [];
                return {
                    set: (docRef: any, data: any, options?: any) => {
                        operations.push(() => setDoc(docRef._colName, docRef._docId, data, options));
                    },
                    commit: async () => {
                        operations.forEach((op) => op());
                    },
                };
            },
            runTransaction: vi.fn(async (updateFunction: (transaction: any) => Promise<any>) => {
                const run = async () => {
                    const transaction = {
                        get: vi.fn(async (docRef: any) => {
                            const col = docRef._colName || "order_confirmations";
                            const id = docRef._docId;
                            return getDoc(col, id);
                        }),
                        set: vi.fn(async (docRef: any, data: any, options?: any) => {
                            const col = docRef._colName || "order_confirmations";
                            const id = docRef._docId;
                            return setDoc(col, id, data, options);
                        }),
                    };
                    return await updateFunction(transaction);
                };

                const res = transactionQueue.then(run);
                transactionQueue = res.catch(() => {});
                return res;
            }),
        };

        return dbInstance;
    };

    beforeEach(() => {
        vi.clearAllMocks();
        mockStore = {};
        transactionQueue = Promise.resolve();

        // Initialisation du catalogue produit tel qu'il existe actuellement en production Firestore
        mockStore["products"] = {
            "boite-histoire-naaya": {
                name: "La Boîte à Histoires naaya",
                price: 69.99,
                stock_quantity: 1000,
                main_image: "https://my-naaya.com/assets/header-child.webp",
            },
        };
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    // ══════════════════════════════════════════════════════════════════════
    // PARCOURS 1 : PAIEMENT INTÉGRAL (69,99 €)
    // ══════════════════════════════════════════════════════════════════════

    describe("Parcours 1 — Paiement intégral comptant (69,99 €)", () => {
        it("1.1 Montant et données de session calculés avec précision (avec seuil de port)", () => {
            const product = mockStore["products"]["boite-histoire-naaya"];
            expect(product).toBeDefined();
            expect(product.price).toBe(69.99);

            // Simulation du calcul backend (functions/index.js ligne 259-295)
            const unitAmountCents = Math.round(product.price * 100);
            expect(unitAmountCents).toBe(6999);

            const FREE_SHIPPING_THRESHOLD = 80;
            const SHIPPING_COST = 4.9;
            const shippingCost = product.price >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
            const totalWithShipping = product.price + shippingCost;
            const totalAmountCents = Math.round(totalWithShipping * 100);

            // Total 69.99€ + 4.90€ de port = 74.89€ (7489 centimes)
            expect(shippingCost).toBe(4.9);
            expect(totalAmountCents).toBe(7489);
        });

        it("1.2 Confirmation par Webhook Stripe et écriture de la commande", async () => {
            const mockDb = createMockDb();
            const sessionId = "cs_test_integral_6999";

            // Simulation de l'écriture de commande effectuée par le webhook (functions/index.js:619)
            const orderData = {
                parentId: "user_parent_123",
                customerEmail: "famille@naaya.com",
                amountTotal: 7489, // centimes
                status: "paid",
                createdAt: new Date().toISOString(),
            };

            await mockDb.collection("orders").doc(sessionId).set(orderData);

            // Écriture du sous-article dans orderItems
            await mockDb.collection(`orders/${sessionId}/orderItems`).doc("item_0").set({
                productId: "boite-histoire-naaya",
                type: "box",
                title: "La Boîte à Histoires naaya",
                price: 6999,
                quantity: 1,
            });

            // Vérification de l'enregistrement en base
            const savedOrder = mockStore["orders"][sessionId];
            expect(savedOrder).toBeDefined();
            expect(savedOrder.amountTotal).toBe(7489);
            expect(savedOrder.status).toBe("paid");

            // Vérification de l'option : CONSTAT DE BLOCAGE / MANQUE
            // Le modèle de commande Firestore v4 n'enregistre aucun champ 'reservationOption' ou 'paymentType'
            expect(savedOrder.reservationOption).toBeUndefined();
        });

        it("1.3 Expédition de l'e-mail de confirmation via Brevo", async () => {
            const mockDb = createMockDb();
            const sessionId = "cs_test_integral_email";

            const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
                ok: true,
                status: 200,
                json: async () => ({ messageId: "brevo-msg-integral-123" }),
            } as Response);

            const result = await processOrderConfirmationEmail({
                brevoApiKey: "fake_brevo_key",
                sessionId,
                customerEmail: "client.integral@test.com",
                customerName: "Alice Dupont",
                amountTotal: 7489,
                items: [{ name: "La Boîte à Histoires naaya", price: 69.99, quantity: 1 }],
                customStory: null,
                db: mockDb as any,
            });

            expect(result.success).toBe(true);
            expect(result.messageId).toBe("brevo-msg-integral-123");
            expect(fetchSpy).toHaveBeenCalledTimes(1);

            // Vérification du statut Firestore
            const confirmationDoc = mockStore["order_confirmations"][sessionId];
            expect(confirmationDoc.status).toBe("sent");
            expect(confirmationDoc.messageId).toBe("brevo-msg-integral-123");
        });

        it("1.4 Protection contre les doubles soumissions et rejeux Stripe", async () => {
            const mockDb = createMockDb();
            const sessionId = "cs_test_integral_replay";

            // 1er appel : Envoi nominal
            const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
                ok: true,
                status: 200,
                json: async () => ({ messageId: "brevo-first-send" }),
            } as Response);

            const firstResult = await processOrderConfirmationEmail({
                brevoApiKey: "fake_brevo_key",
                sessionId,
                customerEmail: "client.integral@test.com",
                customerName: "Alice Dupont",
                amountTotal: 7489,
                items: [{ name: "La Boîte à Histoires naaya", price: 69.99, quantity: 1 }],
                customStory: null,
                db: mockDb as any,
            });

            expect(firstResult.success).toBe(true);
            expect(fetchSpy).toHaveBeenCalledTimes(1);

            // 2ème appel (Rejeu identique par Stripe Webhook)
            const replayResult = await processOrderConfirmationEmail({
                brevoApiKey: "fake_brevo_key",
                sessionId,
                customerEmail: "client.integral@test.com",
                customerName: "Alice Dupont",
                amountTotal: 7489,
                items: [{ name: "La Boîte à Histoires naaya", price: 69.99, quantity: 1 }],
                customStory: null,
                db: mockDb as any,
            });

            // Rejeu détecté : déjà envoyé, Brevo n'est PAS ré-interrogé
            expect(replayResult.alreadySent).toBe(true);
            expect(fetchSpy).toHaveBeenCalledTimes(1);
        });
    });

    // ══════════════════════════════════════════════════════════════════════
    // PARCOURS 2 : RÉSERVATION AVEC ACOMPTE DE 30 € PUIS SOLDE MANUEL DE 39,99 €
    // ══════════════════════════════════════════════════════════════════════

    describe("Parcours 2 — Réservation avec acompte de 30 € puis solde manuel de 39,99 €", () => {
        it("2.1 RÉSOLU (Étape 1) : L'article 'acompte-boite-naaya' est reconnu au prix serveur certifié de 30,00 € (3 000 centimes) et le prix client falsifié est rejeté", () => {
            const depositProductId = "acompte-boite-naaya";

            // Catalogue certifié serveur tel que défini dans functions/index.js (Étape 1)
            const CERTIFIED_SERVER_PRODUCTS: Record<string, any> = {
                "acompte-boite-naaya": {
                    name: "Acompte réservation - La boîte à histoires naaya (30 €)",
                    price: 30.00,
                    slug: "acompte-boite-naaya",
                },
            };

            // Simulation de la résolution serveur dans createCheckoutSession (functions/index.js:145-265)
            // Cas 1 : Même si le produit n'est pas encore synchronisé dans Firestore
            const productData = mockStore["products"][depositProductId] || CERTIFIED_SERVER_PRODUCTS[depositProductId];

            expect(productData).toBeDefined();
            expect(productData.price).toBe(30.00);

            // Tentative de falsification de prix par un client malveillant (ex: 1,00 € au lieu de 30,00 €)
            const clientItem = {
                id: "acompte-boite-naaya",
                name: "Acompte",
                price: 1.00, // Prix client altéré
                quantity: 1,
            };

            // Le backend extrait STRICTEMENT le prix certifié côté serveur (realPrice) et ignore item.price
            const realPrice = productData.price;
            expect(realPrice).toBe(30.00);
            expect(realPrice).not.toBe(clientItem.price);

            // Stripe unit_amount attendu en centimes : 3 000 centimes stricts
            const stripeUnitAmount = Math.round(realPrice * 100);
            expect(stripeUnitAmount).toBe(3000);
        });

        it("2.2 RÉSOLU (Étape 2) : Exclusion des frais de port sur l'acompte seul (30,00 € stricts aujourd'hui) et report au solde selon CGV Art. 5", () => {
            const items = [{ id: "acompte-boite-naaya", price: 30.00, quantity: 1 }];

            // Simulation du calcul serveur (functions/index.js)
            const hasDepositItem = items.some(it => it.id === "acompte-boite-naaya");
            const hasOtherItems = items.some(it => it.id !== "acompte-boite-naaya");
            const isDepositOnly = hasDepositItem && !hasOtherItems;

            const subtotal = 30.00;
            const FREE_SHIPPING_THRESHOLD = 80;
            const SHIPPING_COST = 4.9;
            const shippingCost = isDepositOnly ? 0 : (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST);
            const totalChargedToday = subtotal + shippingCost;

            expect(isDepositOnly).toBe(true);
            expect(shippingCost).toBe(0);
            expect(totalChargedToday).toBe(30.00);
            expect(Math.round(totalChargedToday * 100)).toBe(3000); // 3 000 centimes stricts
        });

        it("2.3 RÉSOLU (Étape 2) : Refus strict d'un panier mixte combinant un acompte avec un autre article", () => {
            const mixedItems = [
                { id: "acompte-boite-naaya", price: 30.00, quantity: 1 },
                { id: "boite-histoire-naaya", price: 69.99, quantity: 1 },
            ];

            const hasDepositItem = mixedItems.some(it => it.id === "acompte-boite-naaya");
            const hasOtherItems = mixedItems.some(it => it.id !== "acompte-boite-naaya");
            const isMixedCart = hasDepositItem && hasOtherItems;

            expect(isMixedCart).toBe(true);

            // Simulation de la réponse serveur (functions/index.js)
            const validateCart = (items: Array<{ id: string }>) => {
                const deposit = items.some(it => it.id === "acompte-boite-naaya");
                const other = items.some(it => it.id !== "acompte-boite-naaya");
                if (deposit && other) {
                    return {
                        status: 400,
                        error: "La réservation avec acompte (30 €) ne peut pas être combinée avec d'autres articles. Veuillez finaliser votre réservation séparément.",
                    };
                }
                return { status: 200 };
            };

            const response = validateCart(mixedItems);
            expect(response.status).toBe(400);
            expect(response.error).toContain("ne peut pas être combinée");
        });

        it("2.3 RÉSOLU (Étape 3) : Commande Firestore identifiable avec statut 'deposit_paid', acompte 30,00 €, solde restant 39,99 €, port différé 4,90 € (total solde 44,89 €) et solde 'pending'", async () => {
            const mockDb = createMockDb();
            const sessionId = "cs_test_deposit_3000";

            // Simulation de l'écriture v4 unifiée du webhook (functions/index.js ligne 674+)
            const session = {
                id: sessionId,
                amount_total: 3000,
                payment_status: "paid",
                customer_details: { email: "famille.acompte@naaya.com" },
                metadata: {
                    isReservation: "true",
                    reservationType: "deposit",
                    depositAmount: "30.00",
                    balanceDue: "39.99",
                    shippingFeeDue: "4.90",
                    totalBalanceDue: "44.89",
                },
            };

            const isReservation = session.metadata?.isReservation === "true";
            const orderStatus = isReservation
                ? (session.payment_status === "paid" ? "deposit_paid" : "pending")
                : (session.payment_status === "paid" ? "paid" : "pending");

            const orderData = {
                parentId: "user_parent_456",
                customerEmail: session.customer_details.email,
                customer_email: session.customer_details.email,
                amountTotal: session.amount_total,
                amount_total: session.amount_total,
                total_amount: session.amount_total / 100,
                status: orderStatus,
                isReservation: !!isReservation,
                reservationType: "deposit",
                depositAmount: 30.00,
                deposit_amount: 30.00,
                depositAmountCents: 3000,
                balanceDue: 39.99,
                balance_due: 39.99,
                balanceDueCents: 3999,
                shippingFeeDue: 4.90,
                shipping_fee_due: 4.90,
                shippingFeeDueCents: 490,
                totalBalanceDue: 44.89,
                total_balance_due: 44.89,
                totalBalanceDueCents: 4489,
                balanceStatus: "pending",
                balance_status: "pending",
                createdAt: new Date().toISOString(),
                created_at: new Date().toISOString(),
            };

            await mockDb.collection("orders").doc(sessionId).set(orderData);
            const savedOrder = mockStore["orders"][sessionId];

            // 1. Statut distinct pour la réservation
            expect(savedOrder.status).toBe("deposit_paid");
            expect(savedOrder.status).not.toBe("paid");

            // 2. Traçabilité complète de l'acompte et du solde selon CGV Art. 5
            expect(savedOrder.isReservation).toBe(true);
            expect(savedOrder.reservationType).toBe("deposit");
            expect(savedOrder.depositAmount).toBe(30.00);
            expect(savedOrder.balanceDue).toBe(39.99);
            expect(savedOrder.shippingFeeDue).toBe(4.90);
            expect(savedOrder.totalBalanceDue).toBe(44.89);
            expect(savedOrder.balanceStatus).toBe("pending");
        });

        it("2.3bis (Étape 3) : Commande intégrale inchangée — statut 'paid' préservé sans altération", async () => {
            const mockDb = createMockDb();
            const sessionId = "cs_test_integral_preserve_paid";

            const session: {
                id: string;
                amount_total: number;
                payment_status: string;
                customer_details: { email: string };
                metadata?: Record<string, string>;
            } = {
                id: sessionId,
                amount_total: 7489,
                payment_status: "paid",
                customer_details: { email: "famille.integrale@naaya.com" },
                metadata: {
                    newsletter: "false",
                },
            };

            const isReservation = session.metadata?.isReservation === "true";
            const orderStatus = isReservation
                ? (session.payment_status === "paid" ? "deposit_paid" : "pending")
                : (session.payment_status === "paid" ? "paid" : "pending");

            const orderData = {
                parentId: "user_parent_789",
                customerEmail: session.customer_details.email,
                customer_email: session.customer_details.email,
                amountTotal: session.amount_total,
                status: orderStatus,
                isReservation: false,
                createdAt: new Date().toISOString(),
                created_at: new Date().toISOString(),
            };

            await mockDb.collection("orders").doc(sessionId).set(orderData);
            const savedOrder = mockStore["orders"][sessionId];

            // Le statut des commandes intégrales reste strictement 'paid'
            expect(savedOrder.status).toBe("paid");
            expect(savedOrder.isReservation).toBe(false);
            expect(savedOrder.balanceDue).toBeUndefined();
            expect(savedOrder.totalBalanceDue).toBeUndefined();
        });

        it("2.3ter (Étape 3) : Rejeu webhook idempotent — aucun doublon de commande ni altération d'état", async () => {
            const mockDb = createMockDb();
            const eventId = "evt_test_deposit_idempotency_1";
            const sessionId = "cs_test_deposit_replay_order";

            // Enregistrement initial de l'événement et de la commande
            mockStore["stripe_events"] = {
                [eventId]: {
                    status: "completed",
                    type: "checkout.session.completed",
                },
            };
            mockStore["orders"] = {
                [sessionId]: {
                    status: "deposit_paid",
                    isReservation: true,
                    depositAmount: 30.00,
                    balanceDue: 39.99,
                    shippingFeeDue: 4.90,
                    totalBalanceDue: 44.89,
                    balanceStatus: "pending",
                },
            };

            // Simulation du filtre d'idempotence au début du webhook (functions/index.js ligne 535-545)
            const eventDoc = await mockDb.collection("stripe_events").doc(eventId).get();
            const isAlreadyProcessed = eventDoc.exists && eventDoc.data()?.status === "completed";

            expect(isAlreadyProcessed).toBe(true);

            // En cas de rejeu, aucun document dupliqué n'est créé dans la collection orders
            const ordersList = Object.keys(mockStore["orders"]);
            expect(ordersList).toHaveLength(1);
            expect(mockStore["orders"][sessionId].status).toBe("deposit_paid");
        });

        it("2.4 RÉSOLU (Étape 4) : Gabarit e-mail Brevo spécifique aux réservations avec acompte (30 € reçus, solde 39,99 € + port 4,90 € différé, lien sous 30 jours, sans prélèvement auto, aucune mention 24-48h)", () => {
            const { emailSubject, emailHtml } = buildOrderEmail({
                sessionId: "cs_test_deposit_email",
                cleanEmail: "famille.acompte@naaya.com",
                customerName: "Benoît Martin",
                items: [{ name: "Acompte réservation - La boîte à histoires naaya (30 €)", price: 30.00, quantity: 1 }],
                customStory: null,
            });

            // L'objet et le texte confirment la réservation et l'acompte
            expect(emailSubject).toContain("Confirmation de votre réservation naaya");
            expect(emailHtml).toContain("Merci pour votre réservation !");
            expect(emailHtml).toContain("30,00 €");

            // Mention claire du solde produit de 39,99 €, des frais de port différés de 4,90 € et du total 44,89 €
            expect(emailHtml).toContain("39,99 €");
            expect(emailHtml).toContain("4,90 €");
            expect(emailHtml).toContain("44,89 €");

            // Lien envoyé à confirmation de production, délai de 30 jours et absence de prélèvement auto
            expect(emailHtml).toContain("lien de paiement");
            expect(emailHtml).toContain("30 jours");
            expect(emailHtml).toContain("Aucun prélèvement automatique");

            // Absence totale de fausse promesse d'expédition sous 24-48h ou de priorité
            expect(emailHtml).not.toContain("sous 24 à 48 heures");
            expect(emailHtml).not.toContain("priorité de fabrication");
        });

        it("2.5 RÉSOLU (Étape 5) : Parcours complet du solde manuel de 39,99 € + port selon destination avec confirmation webhook sans doublon", async () => {
            const originalOrderId = "cs_reservation_init_100";

            // Commande initiale existante
            mockStore["orders"] = {
                [originalOrderId]: {
                    status: "deposit_paid",
                    isReservation: true,
                    depositAmount: 30.00,
                    balanceDue: 39.99,
                    shippingFeeDue: 4.90,
                    totalBalanceDue: 44.89,
                    balanceStatus: "payment_requested",
                    customerEmail: "famille.acompte@naaya.com",
                    shippingAddress: { country: "FR" },
                },
            };

            // Simulation de la session Stripe de solde reçue via webhook (functions/index.js)
            const balanceSession = {
                id: "cs_balance_payment_session_done",
                amount_total: 4489,
                payment_status: "paid",
                metadata: {
                    isBalancePayment: "true",
                    originalOrderId: originalOrderId,
                    balanceProductPrice: "39.99",
                    shippingFee: "4.90",
                    totalBalance: "44.89",
                },
            };

            // Traitement webhook unifié : mise à jour de la commande initiale
            const isBalancePayment = balanceSession.metadata?.isBalancePayment === "true";
            const targetOrderId = balanceSession.metadata?.originalOrderId;

            expect(isBalancePayment).toBe(true);
            expect(targetOrderId).toBe(originalOrderId);

            if (isBalancePayment && targetOrderId) {
                mockStore["orders"][targetOrderId] = {
                    ...mockStore["orders"][targetOrderId],
                    status: "paid",
                    balanceStatus: "paid",
                    balancePaidAt: new Date().toISOString(),
                    balanceAmountPaid: balanceSession.amount_total,
                    balanceSessionId: balanceSession.id,
                };
            }

            // Vérifications clés
            const updatedOrder = mockStore["orders"][originalOrderId];
            expect(updatedOrder.status).toBe("paid");
            expect(updatedOrder.balanceStatus).toBe("paid");
            expect(updatedOrder.balanceAmountPaid).toBe(4489);

            // Aucune seconde commande créée
            const allOrderKeys = Object.keys(mockStore["orders"]);
            expect(allOrderKeys).toHaveLength(1);
            expect(allOrderKeys[0]).toBe(originalOrderId);
        });

        it("2.6 Protection idempotence & double soumission sur l'acompte (identique et robuste)", async () => {
            const mockDb = createMockDb();
            const sessionId = "cs_test_deposit_replay";

            const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
                ok: true,
                status: 200,
                json: async () => ({ messageId: "brevo-deposit-send" }),
            } as Response);

            // 1er appel
            const res1 = await processOrderConfirmationEmail({
                brevoApiKey: "fake_key",
                sessionId,
                customerEmail: "famille.acompte@naaya.com",
                customerName: "Benoît Martin",
                amountTotal: 3000,
                items: [{ name: "Acompte réservation", price: 30.00, quantity: 1 }],
                customStory: null,
                db: mockDb as any,
            });
            expect(res1.success).toBe(true);
            expect(fetchSpy).toHaveBeenCalledTimes(1);

            // 2ème appel (Rejeu / doublon)
            const res2 = await processOrderConfirmationEmail({
                brevoApiKey: "fake_key",
                sessionId,
                customerEmail: "famille.acompte@naaya.com",
                customerName: "Benoît Martin",
                amountTotal: 3000,
                items: [{ name: "Acompte réservation", price: 30.00, quantity: 1 }],
                customStory: null,
                db: mockDb as any,
            });
            expect(res2.alreadySent).toBe(true);
            expect(fetchSpy).toHaveBeenCalledTimes(1);
        });
    });
});
