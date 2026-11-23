import { describe, it, expect, vi, beforeEach } from "vitest";

// Définir un projet Google Cloud fictif pour éviter les latences de découverte Auth en environnement de test
process.env.GCLOUD_PROJECT = process.env.GCLOUD_PROJECT || "naaya-test";

// Import des fonctions HTTP et des logiques pures depuis functions/index.js
const {
    getProducts,
    handleGetProductsLogic,
    validateCart,
    handleValidateCartLogic,
    createCheckoutSession,
    handleCreateCheckoutSessionLogic,
    handleStripeWebhook,
    handleStripeWebhookLogic,
    admin: functionsAdmin,
} = require("../functions/index.js");

const {
    calculateShippingFeeForCountry,
} = require("../functions/utils/cartValidator");

const admin = functionsAdmin || require("firebase-admin");

/**
 * ══════════════════════════════════════════════════════════════════════
 * SUITE DE TESTS COMPLÈTE - FIREBASE CLOUD FUNCTIONS V2 (naaya)
 * ══════════════════════════════════════════════════════════════════════
 * Couvre les 4 endpoints HTTP et leurs fonctions logiques associées :
 * - R1. getProducts (Catalogue, prix, Firestore, repli serveur, cache HTTP)
 * - R2. createCheckoutSession (Validation panier, prix, stocks, session Stripe)
 * - R3. validateCart (Certification panier, frais de port, acompte, stocks)
 * - R4. handleStripeWebhook (Signature cryptographique, idempotence, commandes, stocks)
 * ══════════════════════════════════════════════════════════════════════
 */
describe("Firebase Functions Backend API (naaya)", () => {
    let mockStore: Record<string, Record<string, any>> = {};

    // Mock Firestore en mémoire avec support complet des collections, batchs, requêtes chaînées et documents
    const createMockDb = () => {
        const store = mockStore;

        const getDoc = (col: string, id: string) => {
            const data = store[col]?.[id];
            return {
                id,
                exists: !!data,
                data: () => (data ? JSON.parse(JSON.stringify(data)) : undefined),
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

        const updateDoc = (col: string, id: string, data: any) => {
            if (!store[col]) store[col] = {};
            const current = store[col][id] || {};
            const updated = { ...current };

            for (const [key, value] of Object.entries(data)) {
                // Gestion de FieldValue.increment (support NumericIncrementTransform et _operand)
                if (value && typeof value === "object" && (typeof (value as any).operand === "number" || typeof (value as any)._operand === "number")) {
                    const incVal = (value as any).operand ?? (value as any)._operand ?? 0;
                    updated[key] = (typeof updated[key] === "number" ? updated[key] : 0) + incVal;
                } else if (value && typeof value === "object" && (value as any).isIncrement) {
                    updated[key] = (typeof updated[key] === "number" ? updated[key] : 0) + (value as any).amount;
                } else {
                    updated[key] = value;
                }
            }

            store[col][id] = updated;
        };

        let dbInstance: any;

        const createDocRef = (colName: string, docId: string) => ({
            _colName: colName,
            _docId: docId,
            id: docId,
            get: vi.fn(async () => getDoc(colName, docId)),
            set: vi.fn(async (data: any, options?: any) => setDoc(colName, docId, data, options)),
            update: vi.fn(async (data: any) => updateDoc(colName, docId, data)),
            collection: (subColName: string) => dbInstance.collection(`${colName}/${docId}/${subColName}`),
        });

        const createQuery = (docsList: any[]) => ({
            limit: vi.fn((n: number) => createQuery(docsList.slice(0, n))),
            get: vi.fn(async () => ({
                empty: docsList.length === 0,
                size: docsList.length,
                docs: docsList,
                forEach: (callback: any) => docsList.forEach(callback),
            })),
            where: vi.fn((field: string, op: string, val: any) => {
                const filtered = docsList.filter(d => {
                    const data = d.data();
                    if (op === "==") return data[field] === val;
                    if (op === "in" && Array.isArray(val)) return val.includes(data[field]);
                    return true;
                });
                return createQuery(filtered);
            }),
        });

        const createColRef = (colName: string) => {
            const getDocsList = () => {
                const subDocs = store[colName] || {};
                return Object.entries(subDocs).map(([id, data]) => ({
                    id,
                    exists: true,
                    data: () => JSON.parse(JSON.stringify(data)),
                }));
            };

            return {
                _colName: colName,
                doc: (docId: string) => createDocRef(colName, docId),
                get: vi.fn(async () => {
                    const docs = getDocsList();
                    return {
                        empty: docs.length === 0,
                        size: docs.length,
                        docs,
                        forEach: (callback: any) => docs.forEach(callback),
                    };
                }),
                where: (field: string, op: string, val: any) => {
                    const docs = getDocsList();
                    const filtered = docs.filter(d => {
                        const data = d.data();
                        if (op === "==") return data[field] === val;
                        if (op === "in" && Array.isArray(val)) return val.includes(data[field]);
                        return true;
                    });
                    return createQuery(filtered);
                },
                limit: (n: number) => {
                    const docs = getDocsList().slice(0, n);
                    return createQuery(docs);
                },
            };
        };

        dbInstance = {
            collection: (colName: string) => createColRef(colName),
            getAll: vi.fn(async (...refs: any[]) => {
                return refs.map(ref => getDoc(ref._colName, ref._docId));
            }),
            batch: vi.fn(() => {
                const operations: Array<() => void> = [];
                return {
                    set: vi.fn((docRef: any, data: any, options?: any) => {
                        operations.push(() => setDoc(docRef._colName, docRef._docId, data, options));
                    }),
                    update: vi.fn((docRef: any, data: any) => {
                        operations.push(() => updateDoc(docRef._colName, docRef._docId, data));
                    }),
                    commit: vi.fn(async () => {
                        operations.forEach(op => op());
                    }),
                };
            }),
            runTransaction: vi.fn(async (updateFunction: (t: any) => Promise<any>) => {
                const t = {
                    get: vi.fn(async (ref: any) => getDoc(ref._colName, ref._docId)),
                    set: vi.fn(async (ref: any, data: any, options?: any) => setDoc(ref._colName, ref._docId, data, options)),
                    update: vi.fn(async (ref: any, data: any) => updateDoc(ref._colName, ref._docId, data)),
                };
                return await updateFunction(t);
            }),
        };

        return dbInstance;
    };

    const origFieldValue = admin.firestore.FieldValue;
    const origTimestamp = admin.firestore.Timestamp;

    beforeEach(() => {
        vi.clearAllMocks();
        mockStore = {};
        const mockDb = createMockDb();
        const firestoreMock: any = vi.fn(() => mockDb);
        firestoreMock.FieldValue = origFieldValue;
        firestoreMock.Timestamp = origTimestamp;
        Object.defineProperty(admin, "firestore", {
            get: () => firestoreMock,
            configurable: true,
        });
    });

    // ──────────────────────────────────────────────────────────────────
    // R1. getProducts & handleGetProductsLogic
    // ──────────────────────────────────────────────────────────────────
    describe("R1. Récupération des produits (getProducts)", () => {
        it("récupère les produits actifs depuis Firestore et harmonise les champs de stock", async () => {
            const db = createMockDb();
            mockStore["products"] = {
                "boite-histoire-naaya": {
                    slug: "boite-histoire-naaya",
                    name: "La Boîte à Histoires naaya",
                    price: 69.99,
                    description: "Conteur audio sans écran",
                    main_image: "https://my-naaya.com/assets/box.webp",
                    stock_quantity: 150,
                    status: "published",
                },
                "carte-conte-afrique": {
                    slug: "carte-conte-afrique",
                    name: "Carte conte Afrique",
                    price: 14.90,
                    description: "Histoires africaines",
                    main_image: "https://my-naaya.com/assets/carte.webp",
                    stock: 45, // Utilisation du champ legacy stock
                    status: "published",
                },
                "ancien-produit-archive": {
                    slug: "ancien-produit-archive",
                    name: "Ancien produit",
                    price: 9.90,
                    status: "archived", // Doit être exclu
                },
            };

            const result = await handleGetProductsLogic({ db });

            expect(result.statusCode).toBe(200);
            expect(result.body.success).toBe(true);
            expect(result.body.count).toBe(2);

            const prods = result.body.products;
            const boite = prods.find((p: any) => p.id === "boite-histoire-naaya");
            expect(boite).toBeDefined();
            expect(boite.price).toBe(69.99);
            expect(boite.stock).toBe(150);

            const carte = prods.find((p: any) => p.id === "carte-conte-afrique");
            expect(carte).toBeDefined();
            expect(carte.price).toBe(14.90);
            expect(carte.stock).toBe(45);

            const archive = prods.find((p: any) => p.id === "ancien-produit-archive");
            expect(archive).toBeUndefined();
        });

        it("utilise le repli certifié serveur si la collection Firestore est vide", async () => {
            const db = createMockDb(); // collection products inexistante
            const result = await handleGetProductsLogic({ db });

            expect(result.statusCode).toBe(200);
            expect(result.body.success).toBe(true);
            expect(result.body.products.length).toBeGreaterThan(0);

            const prods = result.body.products;
            const boite = prods.find((p: any) => p.slug === "boite-histoire-naaya");
            expect(boite).toBeDefined();
            expect(boite.price).toBe(69.99);

            const acompte = prods.find((p: any) => p.slug === "acompte-boite-naaya");
            expect(acompte).toBeDefined();
            expect(acompte.price).toBe(30.00);
        });

        it("est résilient et bascule sur le repli en cas d'erreur de lecture Firestore", async () => {
            const db = {
                collection: vi.fn(() => ({
                    get: vi.fn().mockRejectedValue(new Error("Firestore timeout exception")),
                })),
            };

            const result = await handleGetProductsLogic({ db: db as any });
            expect(result.statusCode).toBe(200);
            expect(result.body.success).toBe(true);
            expect(result.body.products.length).toBeGreaterThan(0);
        });

        it("rejette les requêtes non-GET dans le handler HTTP getProducts", async () => {
            const req: any = {
                method: "POST",
                headers: { origin: "https://my-naaya.com" },
                get: (h: string) => req.headers[h.toLowerCase()],
            };
            const res: any = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn(),
                setHeader: vi.fn(),
                getHeader: vi.fn(),
            };

            await (getProducts as any)(req, res);

            expect(res.status).toHaveBeenCalledWith(405);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false, error: "Méthode non autorisée" })
            );
        });

        it("retourne l'en-tête Cache-Control pour les requêtes GET valides", async () => {
            const req: any = {
                method: "GET",
                headers: { origin: "https://my-naaya.com" },
                get: (h: string) => req.headers[h.toLowerCase()],
            };

            const res: any = {
                set: vi.fn().mockReturnThis(),
                setHeader: vi.fn().mockReturnThis(),
                getHeader: vi.fn(),
                status: vi.fn().mockReturnThis(),
                json: vi.fn(),
            };

            await new Promise<void>((resolve) => {
                res.json.mockImplementation(() => resolve());
                (getProducts as any)(req, res);
            });

            expect(res.set).toHaveBeenCalledWith("Cache-Control", expect.stringContaining("max-age=300"));
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: true, products: expect.any(Array) })
            );
        });
    });

    // ──────────────────────────────────────────────────────────────────
    // R2. createCheckoutSession & handleCreateCheckoutSessionLogic
    // ──────────────────────────────────────────────────────────────────
    describe("R2. Création de session Checkout Stripe (createCheckoutSession)", () => {
        const mockStripe = {
            checkout: {
                sessions: {
                    create: vi.fn(async (params: any) => ({
                        id: "cs_test_session_abc",
                        url: "https://checkout.stripe.com/c/pay/cs_test_session_abc",
                        params,
                    })),
                },
            },
        };

        it("génère une session nominale avec vérification du prix réel en base et enregistrement pending_checkouts", async () => {
            const db = createMockDb();
            mockStore["products"] = {
                "boite-histoire-naaya": {
                    name: "La Boîte à Histoires naaya",
                    price: 69.99,
                    stock_quantity: 50,
                },
            };

            const items = [
                {
                    id: "boite-histoire-naaya",
                    name: "Nom falsifié client",
                    price: 1.00, // Prix client frauduleux à ignorer
                    quantity: 1,
                },
            ];

            const result = await handleCreateCheckoutSessionLogic({
                items,
                newsletter: true,
                firebaseUID: "user-123",
                email: "parent@naaya.com",
                db,
                stripe: mockStripe as any,
                siteBaseUrl: "https://my-naaya.com",
            });

            expect(result.statusCode).toBe(200);
            expect(result.body.success).toBe(true);
            expect(result.body.url).toBe("https://checkout.stripe.com/c/pay/cs_test_session_abc");
            expect(result.body.sessionId).toBe("cs_test_session_abc");

            // Vérifier les arguments passés à Stripe (prix certifié serveur 69.99€ = 6999 centimes)
            const stripeParams = mockStripe.checkout.sessions.create.mock.calls[0][0];
            expect(stripeParams.line_items).toHaveLength(1);
            expect(stripeParams.line_items[0].price_data.unit_amount).toBe(6999);
            expect(stripeParams.line_items[0].quantity).toBe(1);
            expect(stripeParams.client_reference_id).toBe("user-123");

            // Vérifier la sauvegarde dans Firestore pending_checkouts
            expect(mockStore["pending_checkouts"]["cs_test_session_abc"]).toBeDefined();
            expect(mockStore["pending_checkouts"]["cs_test_session_abc"].items[0].price).toBe(69.99);
        });

        it("rejette un panier vide avec code HTTP 400", async () => {
            const db = createMockDb();
            const result = await handleCreateCheckoutSessionLogic({
                items: [],
                db,
                stripe: mockStripe as any,
            });

            expect(result.statusCode).toBe(400);
            expect(result.body.success).toBe(false);
            expect(result.body.error).toContain("panier est vide");
        });

        it("rejette un panier combinant l'acompte de 30 € avec un autre produit (panier mixte interdit)", async () => {
            const db = createMockDb();
            const items = [
                { id: "acompte-boite-naaya", quantity: 1 },
                { id: "boite-histoire-naaya", quantity: 1 },
            ];

            const result = await handleCreateCheckoutSessionLogic({
                items,
                db,
                stripe: mockStripe as any,
            });

            expect(result.statusCode).toBe(400);
            expect(result.body.success).toBe(false);
            expect(result.body.error).toContain("ne peut pas être combinée avec d'autres articles");
        });

        it("rejette une commande demandant plus d'articles que le stock disponible (HTTP 409)", async () => {
            const db = createMockDb();
            mockStore["products"] = {
                "boite-histoire-naaya": {
                    name: "La Boîte à Histoires naaya",
                    price: 69.99,
                    stock_quantity: 3, // Stock limité à 3
                },
            };

            const items = [
                { id: "boite-histoire-naaya", quantity: 5 }, // Demande 5
            ];

            const result = await handleCreateCheckoutSessionLogic({
                items,
                db,
                stripe: mockStripe as any,
            });

            expect(result.statusCode).toBe(409);
            expect(result.body.success).toBe(false);
            expect(result.body.error).toContain("Stock insuffisant");
        });

        it("rejette un produit inconnu non présent en base ni en secours (HTTP 404)", async () => {
            const db = createMockDb();
            const items = [
                { id: "produit-inexistant-xyz", quantity: 1 },
            ];

            const result = await handleCreateCheckoutSessionLogic({
                items,
                db,
                stripe: mockStripe as any,
            });

            expect(result.statusCode).toBe(404);
            expect(result.body.success).toBe(false);
            expect(result.body.error).toContain("n'existe pas dans le catalogue");
        });

        it("intègre les métadonnées de personnalisation d'histoire dans la session Stripe", async () => {
            const db = createMockDb();
            const items = [
                {
                    id: "boite-histoire-naaya",
                    quantity: 1,
                    customization: {
                        childName: "Léa",
                        storyTitle: "Le voyage magique",
                        culture: "Afrique",
                        theme: "Aventure",
                    },
                },
            ];

            await handleCreateCheckoutSessionLogic({
                items,
                db,
                stripe: mockStripe as any,
            });

            const stripeParams = mockStripe.checkout.sessions.create.mock.calls[0][0];
            expect(stripeParams.metadata.hasCustomStory).toBe("true");
            expect(stripeParams.metadata.childName).toBe("Léa");
            expect(stripeParams.metadata.storyTitle).toBe("Le voyage magique");
        });

        it("rejette les requêtes HTTP non-POST dans createCheckoutSession", async () => {
            const req: any = {
                method: "GET",
                headers: { origin: "https://my-naaya.com" },
                get: (h: string) => req.headers[h.toLowerCase()],
            };
            const res: any = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn(),
                setHeader: vi.fn(),
                getHeader: vi.fn(),
            };

            await (createCheckoutSession as any)(req, res);

            expect(res.status).toHaveBeenCalledWith(405);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false, error: "Méthode non autorisée" })
            );
        });
    });

    // ──────────────────────────────────────────────────────────────────
    // R3. validateCart & handleValidateCartLogic
    // ──────────────────────────────────────────────────────────────────
    describe("R3. Gestion et validation du panier (validateCart)", () => {
        it("valide avec succès un panier sous le seuil de port gratuit en France (4.90 € appliqués)", async () => {
            const db = createMockDb();
            mockStore["products"] = {
                "boite-histoire-naaya": {
                    slug: "boite-histoire-naaya",
                    name: "La Boîte à Histoires naaya",
                    price: 69.99,
                    stock_quantity: 100,
                },
            };

            const items = [{ id: "boite-histoire-naaya", quantity: 1 }];
            const result = await handleValidateCartLogic({
                items,
                shippingCountry: "FR",
                db,
            });

            expect(result.statusCode).toBe(200);
            expect(result.body.success).toBe(true);
            expect(result.body.valid).toBe(true);
            expect(result.body.subtotal).toBe(69.99);
            expect(result.body.shippingFee).toBe(4.90);
            expect(result.body.isFreeShipping).toBe(false);
            expect(result.body.total).toBe(74.89);
            expect(result.body.issues).toHaveLength(0);
        });

        it("applique la gratuité des frais de port dès 80 € d'achats en France métropolitaine", async () => {
            const db = createMockDb();
            mockStore["products"] = {
                "boite-histoire-naaya": {
                    slug: "boite-histoire-naaya",
                    name: "La Boîte à Histoires naaya",
                    price: 69.99,
                    stock_quantity: 100,
                },
                "carte-conte-afrique": {
                    slug: "carte-conte-afrique",
                    name: "Carte conte Afrique",
                    price: 14.90,
                    stock_quantity: 50,
                },
            };

            // 69.99 + 14.90 = 84.89 € (>= 80 €)
            const items = [
                { id: "boite-histoire-naaya", quantity: 1 },
                { id: "carte-conte-afrique", quantity: 1 },
            ];

            const result = await handleValidateCartLogic({
                items,
                shippingCountry: "FR",
                db,
            });

            expect(result.body.valid).toBe(true);
            expect(result.body.subtotal).toBe(84.89);
            expect(result.body.shippingFee).toBe(0);
            expect(result.body.isFreeShipping).toBe(true);
            expect(result.body.total).toBe(84.89);
        });

        it("calcule correctement les frais pour l'Union Européenne (12.60 €)", async () => {
            const db = createMockDb();
            const items = [{ id: "boite-histoire-naaya", quantity: 1 }];

            const result = await handleValidateCartLogic({
                items,
                shippingCountry: "BE",
                db,
            });

            expect(result.body.valid).toBe(true);
            expect(result.body.shippingFee).toBe(12.60);
            expect(result.body.isFreeShipping).toBe(false);
            expect(result.body.total).toBe(82.59);
        });

        it("reporte les frais de port pour l'acompte de réservation (0 € immédiat)", async () => {
            const db = createMockDb();
            const items = [{ id: "acompte-boite-naaya", quantity: 1 }];

            const result = await handleValidateCartLogic({
                items,
                shippingCountry: "FR",
                db,
            });

            expect(result.body.valid).toBe(true);
            expect(result.body.isDepositOnly).toBe(true);
            expect(result.body.shippingFee).toBe(0);
            expect(result.body.total).toBe(30.00);
        });

        it("détecte et signale les issues : panier mixte acompte interdit", async () => {
            const db = createMockDb();
            const items = [
                { id: "acompte-boite-naaya", quantity: 1 },
                { id: "boite-histoire-naaya", quantity: 1 },
            ];

            const result = await handleValidateCartLogic({
                items,
                db,
            });

            expect(result.body.valid).toBe(false);
            const mixedIssue = result.body.issues.find((i: any) => i.code === "MIXED_DEPOSIT_CART");
            expect(mixedIssue).toBeDefined();
        });

        it("détecte et signale les issues : stock insuffisant", async () => {
            const db = createMockDb();
            mockStore["products"] = {
                "boite-histoire-naaya": {
                    name: "La Boîte à Histoires naaya",
                    price: 69.99,
                    stock_quantity: 2,
                },
            };

            const items = [{ id: "boite-histoire-naaya", quantity: 5 }];
            const result = await handleValidateCartLogic({
                items,
                db,
            });

            expect(result.body.valid).toBe(false);
            const stockIssue = result.body.issues.find((i: any) => i.code === "INSUFFICIENT_STOCK");
            expect(stockIssue).toBeDefined();
            expect(stockIssue.availableStock).toBe(2);
            expect(stockIssue.requestedQuantity).toBe(5);
        });

        it("rejette un panier vide avec code HTTP 400", async () => {
            const db = createMockDb();
            const result = await handleValidateCartLogic({
                items: [],
                db,
            });

            expect(result.statusCode).toBe(400);
            expect(result.body.valid).toBe(false);
            expect(result.body.issues[0].code).toBe("EMPTY_CART");
        });

        it("rejette les requêtes non-POST dans le contrôleur HTTP validateCart", async () => {
            const req: any = {
                method: "GET",
                headers: { origin: "https://my-naaya.com" },
                get: (h: string) => req.headers[h.toLowerCase()],
            };
            const res: any = {
                status: vi.fn().mockReturnThis(),
                json: vi.fn(),
                setHeader: vi.fn(),
                getHeader: vi.fn(),
            };

            await (validateCart as any)(req, res);

            expect(res.status).toHaveBeenCalledWith(405);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false, error: "Méthode non autorisée" })
            );
        });
    });

    // ──────────────────────────────────────────────────────────────────
    // R4. handleStripeWebhook & handleStripeWebhookLogic
    // ──────────────────────────────────────────────────────────────────
    describe("R4. Webhook Stripe & Traitement des paiements (handleStripeWebhook)", () => {
        const mockStripeClient = {
            checkout: {
                sessions: {
                    listLineItems: vi.fn(async () => ({
                        data: [
                            { id: "li_1", description: "La Boîte à Histoires naaya", price: { unit_amount: 6999 }, quantity: 2 },
                        ],
                    })),
                },
            },
        };

        it("rejette les requêtes sans en-tête stripe-signature (HTTP 400)", async () => {
            const req: any = {
                method: "POST",
                headers: {},
                rawBody: Buffer.from("payload"),
            };
            const res: any = {
                status: vi.fn().mockReturnThis(),
                send: vi.fn(),
            };

            await (handleStripeWebhook as any)(req, res);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.send).toHaveBeenCalledWith("Signature manquante");
        });

        it("traite checkout.session.completed, enregistre la commande et décrémente les stocks (stock_quantity et stock)", async () => {
            const db = createMockDb();
            const sessionId = "cs_webhook_nominal_test";

            // État initial dans pending_checkouts
            mockStore["pending_checkouts"] = {
                [sessionId]: {
                    sessionId,
                    items: [
                        { id: "boite-histoire-naaya", quantity: 2 },
                    ],
                },
            };

            // État initial du produit dans Firestore avec les 2 champs pour tester l'harmonisation
            mockStore["products"] = {
                "boite-histoire-naaya": {
                    name: "La Boîte à Histoires naaya",
                    price: 69.99,
                    stock_quantity: 100,
                    stock: 100,
                },
            };

            const event = {
                id: "evt_test_checkout_completed",
                type: "checkout.session.completed",
                data: {
                    object: {
                        id: sessionId,
                        object: "checkout.session",
                        payment_status: "paid",
                        amount_total: 13998,
                        currency: "eur",
                        customer_details: {
                            email: "parent@naaya.com",
                            name: "Camille Dupont",
                        },
                        shipping_details: {
                            address: {
                                line1: "10 rue de la Paix",
                                city: "Paris",
                                postal_code: "75001",
                                country: "FR",
                            },
                        },
                        metadata: {},
                    },
                },
            };

            const result = await handleStripeWebhookLogic({
                event,
                db,
                stripe: mockStripeClient as any,
                brevoApiKeyVal: null,
            });

            expect(result.status).toBe(200);
            expect(result.body.received).toBe(true);

            // 1. Vérifier l'enregistrement d'idempotence
            expect(mockStore["stripe_events"]["evt_test_checkout_completed"]).toBeDefined();
            expect(mockStore["stripe_events"]["evt_test_checkout_completed"].status).toBe("completed");

            // 2. Vérifier l'écriture de la commande validée
            expect(mockStore["orders"][sessionId]).toBeDefined();
            expect(mockStore["orders"][sessionId].status).toBe("paid");
            expect(mockStore["orders"][sessionId].customerEmail).toBe("parent@naaya.com");
            expect(mockStore["orders"][sessionId].amountTotal).toBe(13998);

            // 3. Vérifier la décrémentation atomique des stocks (100 - 2 = 98)
            const updatedProduct = mockStore["products"]["boite-histoire-naaya"];
            expect(updatedProduct.stock_quantity).toBe(98);
            expect(updatedProduct.stock).toBe(98);
        });

        it("garantit l'idempotence stricte : un rejeu d'événement déjà consigné retourne 200 sans altération", async () => {
            const db = createMockDb();
            const eventId = "evt_already_processed_123";

            // Marquer l'événement comme déjà complété
            mockStore["stripe_events"] = {
                [eventId]: {
                    eventId,
                    status: "completed",
                    type: "checkout.session.completed",
                },
            };

            const event = {
                id: eventId,
                type: "checkout.session.completed",
                data: {
                    object: { id: "cs_any_session" },
                },
            };

            const result = await handleStripeWebhookLogic({
                event,
                db,
                stripe: mockStripeClient as any,
            });

            expect(result.status).toBe(200);
            expect(result.body.received).toBe(true);
            expect(result.body.alreadyProcessed).toBe(true);
        });

        it("traite checkout.session.async_payment_failed en marquant la commande payment_failed", async () => {
            const db = createMockDb();
            const sessionId = "cs_async_failed_session";

            mockStore["orders"] = {
                [sessionId]: {
                    id: sessionId,
                    status: "pending",
                },
            };

            const event = {
                id: "evt_async_failure_999",
                type: "checkout.session.async_payment_failed",
                data: {
                    object: {
                        id: sessionId,
                        metadata: {},
                    },
                },
            };

            const result = await handleStripeWebhookLogic({
                event,
                db,
                stripe: mockStripeClient as any,
            });

            expect(result.status).toBe(200);
            expect(mockStore["orders"][sessionId].status).toBe("payment_failed");
            expect(mockStore["stripe_events"]["evt_async_failure_999"]).toBeDefined();
            expect(mockStore["stripe_events"]["evt_async_failure_999"].status).toBe("completed");
        });

        it("traite l'échec de solde asynchrone en traçant l'incident dans payment_anomalies", async () => {
            const db = createMockDb();
            const originalOrderId = "order_reservation_123";
            const balanceSessionId = "cs_balance_async_fail";

            mockStore["orders"] = {
                [originalOrderId]: {
                    id: originalOrderId,
                    status: "deposit_paid",
                    balanceStatus: "pending",
                },
            };

            const event = {
                id: "evt_balance_failure_888",
                type: "checkout.session.async_payment_failed",
                data: {
                    object: {
                        id: balanceSessionId,
                        metadata: {
                            isBalancePayment: "true",
                            originalOrderId: originalOrderId,
                        },
                    },
                },
            };

            const result = await handleStripeWebhookLogic({
                event,
                db,
                stripe: mockStripeClient as any,
            });

            expect(result.status).toBe(200);
            expect(mockStore["orders"][originalOrderId].balanceStatus).toBe("failed");
            expect(mockStore["payment_anomalies"][balanceSessionId]).toBeDefined();
            expect(mockStore["payment_anomalies"][balanceSessionId].type).toBe("async_payment_failed");
        });
    });

    // ──────────────────────────────────────────────────────────────────
    // Remédiation Itération 2 : Tests de non-régression et d'endurcissement
    // ──────────────────────────────────────────────────────────────────
    describe("Remédiation Itération 2 : Tests de non-régression et d'endurcissement", () => {
        const mockRemediationStripe = {
            checkout: {
                sessions: {
                    create: vi.fn(async (params: any) => ({
                        id: "cs_remediation_test_123",
                        url: "https://checkout.stripe.com/c/pay/cs_remediation_test_123",
                        params,
                    })),
                    listLineItems: vi.fn(async () => ({
                        data: [
                            { id: "li_rem_1", description: "La Boîte à Histoires naaya", price: { unit_amount: 6999 }, quantity: 1 },
                        ],
                    })),
                },
            },
        };

        it("Faille 1 : Assainit la quantité négative (pending_checkouts a quantity: 1 et le webhook ne décrémente que de 1)", async () => {
            const db = createMockDb();
            const sessionId = "cs_remediation_test_123";

            mockStore["products"] = {
                "boite-histoire-naaya": {
                    name: "La Boîte à Histoires naaya",
                    price: 69.99,
                    stock_quantity: 100,
                    stock: 100,
                },
            };

            // Payload d'attaque avec quantité négative
            const items = [
                { id: "boite-histoire-naaya", quantity: -10 },
            ];

            const result = await handleCreateCheckoutSessionLogic({
                items,
                db,
                stripe: mockRemediationStripe as any,
            });

            expect(result.statusCode).toBe(200);
            expect(result.body.success).toBe(true);

            // Vérifier que pending_checkouts a quantity = 1 et non -10
            const pendingData = mockStore["pending_checkouts"]?.[sessionId];
            expect(pendingData).toBeDefined();
            expect(pendingData.items[0].quantity).toBe(1);

            // Simuler le webhook Stripe checkout.session.completed
            const event = {
                id: "evt_remediation_negative_qty",
                type: "checkout.session.completed",
                data: {
                    object: {
                        id: sessionId,
                        object: "checkout.session",
                        payment_status: "paid",
                        amount_total: 6999,
                        currency: "eur",
                        customer_details: {
                            email: "parent@naaya.com",
                            name: "Parent Test",
                        },
                    },
                },
            };

            await handleStripeWebhookLogic({
                event,
                db,
                stripe: mockRemediationStripe as any,
            });

            // Le stock doit être décrémenté de 1 (100 - 1 = 99), PAS de 10
            expect(mockStore["products"]["boite-histoire-naaya"].stock_quantity).toBe(99);
            expect(mockStore["products"]["boite-histoire-naaya"].stock).toBe(99);
        });

        it("Faille 2 : Ne lève aucune exception TypeError sur codes pays numériques ou objets", async () => {
            const db = createMockDb();

            // 1. Appel direct calculateShippingFeeForCountry avec nombre
            expect(() => calculateShippingFeeForCountry(123, 50, false)).not.toThrow();
            const resNumber = calculateShippingFeeForCountry(123, 50, false);
            expect(resNumber.countryCode).toBe("123");
            expect(resNumber.fee).toBe(14.90);

            // 2. Appel direct calculateShippingFeeForCountry avec objet
            expect(() => calculateShippingFeeForCountry({} as any, 50, false)).not.toThrow();
            const resObj = calculateShippingFeeForCountry({} as any, 50, false);
            expect(resObj.fee).toBe(14.90);

            // 3. Appel handleValidateCartLogic avec shippingCountry numérique
            const items = [{ id: "boite-histoire-naaya", quantity: 1 }];
            const valResult = await handleValidateCartLogic({
                items,
                shippingCountry: 123 as any,
                db,
            });
            expect(valResult.statusCode).toBe(200);
            expect(valResult.body.valid).toBe(true);
            expect(valResult.body.shippingFee).toBe(14.90);

            // 4. Appel handleValidateCartLogic avec shippingCountry objet
            const valResultObj = await handleValidateCartLogic({
                items,
                shippingCountry: {} as any,
                db,
            });
            expect(valResultObj.statusCode).toBe(200);
            expect(valResultObj.body.valid).toBe(true);
        });

        it("Faille 3 : Rejette les éléments nuls ou invalides dans items avec HTTP 400 sans crash", async () => {
            const db = createMockDb();

            // validateCart avec [null]
            const valNull = await handleValidateCartLogic({
                items: [null] as any,
                db,
            });
            expect(valNull.statusCode).toBe(400);
            expect(valNull.body.valid).toBe(false);
            expect(valNull.body.issues[0].code).toBe("EMPTY_CART");

            // validateCart avec [undefined, { invalid: true }]
            const valInvalid = await handleValidateCartLogic({
                items: [undefined, { invalid: true }] as any,
                db,
            });
            expect(valInvalid.statusCode).toBe(400);
            expect(valInvalid.body.valid).toBe(false);

            // createCheckoutSession avec [null]
            const createNull = await handleCreateCheckoutSessionLogic({
                items: [null] as any,
                db,
                stripe: mockRemediationStripe as any,
            });
            expect(createNull.statusCode).toBe(400);
            expect(createNull.body.success).toBe(false);

            // createCheckoutSession avec [undefined, { invalid: true }]
            const createInvalid = await handleCreateCheckoutSessionLogic({
                items: [undefined, { invalid: true }] as any,
                db,
                stripe: mockRemediationStripe as any,
            });
            expect(createInvalid.statusCode).toBe(400);
            expect(createInvalid.body.success).toBe(false);
        });

        it("Faille 4 : Rejette un produit avec status 'archived' dans validateCart et createCheckoutSession", async () => {
            const db = createMockDb();
            mockStore["products"] = {
                "boite-archivee": {
                    id: "boite-archivee",
                    slug: "boite-archivee",
                    name: "Ancienne Boîte Archivée",
                    price: 49.99,
                    stock_quantity: 20,
                    status: "archived",
                },
            };

            const items = [{ id: "boite-archivee", quantity: 1 }];

            // 1. validateCart rejette avec issue PRODUCT_NOT_AVAILABLE
            const valRes = await handleValidateCartLogic({
                items,
                db,
            });
            expect(valRes.body.valid).toBe(false);
            const archivedIssue = valRes.body.issues.find((i: any) => i.code === "PRODUCT_NOT_AVAILABLE");
            expect(archivedIssue).toBeDefined();
            expect(archivedIssue.message).toContain("n'est plus disponible");

            // 2. createCheckoutSession rejette avec code 400
            const createRes = await handleCreateCheckoutSessionLogic({
                items,
                db,
                stripe: mockRemediationStripe as any,
            });
            expect(createRes.statusCode).toBe(400);
            expect(createRes.body.success).toBe(false);
            expect(createRes.body.error).toContain("n'est plus disponible");
        });

        it("Endurcissement additionnel : Borne la quantité d'acompte à 1", async () => {
            const db = createMockDb();
            const items = [{ id: "acompte-boite-naaya", quantity: 5 }];

            // 1. validateCart borne la quantité à 1 et le sous-total à 30 €
            const valRes = await handleValidateCartLogic({
                items,
                db,
            });
            expect(valRes.body.valid).toBe(true);
            expect(valRes.body.items[0].quantity).toBe(1);
            expect(valRes.body.subtotal).toBe(30.00);
            expect(valRes.body.total).toBe(30.00);

            // 2. createCheckoutSession enregistre quantity: 1 dans pending_checkouts
            mockRemediationStripe.checkout.sessions.create.mockClear();
            const createRes = await handleCreateCheckoutSessionLogic({
                items,
                db,
                stripe: mockRemediationStripe as any,
            });
            expect(createRes.statusCode).toBe(200);
            const pendingData = mockStore["pending_checkouts"]?.[createRes.body.sessionId];
            expect(pendingData.items[0].quantity).toBe(1);

            const stripeCallParams = mockRemediationStripe.checkout.sessions.create.mock.calls[0][0];
            expect(stripeCallParams.line_items[0].quantity).toBe(1);
        });

        it("Endurcissement additionnel : Limite le panier à 50 articles maximum", async () => {
            const db = createMockDb();

            // Panier avec 51 articles
            const excessiveItems = Array.from({ length: 51 }, () => ({
                id: "boite-histoire-naaya",
                quantity: 1,
            }));

            // validateCart rejette avec HTTP 400 et issue MAX_ITEMS_EXCEEDED
            const valRes = await handleValidateCartLogic({
                items: excessiveItems,
                db,
            });
            expect(valRes.statusCode).toBe(400);
            expect(valRes.body.valid).toBe(false);
            expect(valRes.body.issues[0].code).toBe("MAX_ITEMS_EXCEEDED");

            // createCheckoutSession rejette avec HTTP 400
            const createRes = await handleCreateCheckoutSessionLogic({
                items: excessiveItems,
                db,
                stripe: mockRemediationStripe as any,
            });
            expect(createRes.statusCode).toBe(400);
            expect(createRes.body.success).toBe(false);
            expect(createRes.body.error).toContain("plus de 50 articles");
        });
    });
});
