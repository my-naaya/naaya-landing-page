import { describe, it, expect, vi, beforeEach } from "vitest";

// Import de la logique réelle du webhook depuis functions/index.js
const { handleStripeWebhookLogic } = require("../functions/index.js");

/**
 * ══════════════════════════════════════════════════════════════════════
 * TESTS DE SÉCURITÉ DU WEBHOOK STRIPE : ÉCHEC ASYNCHRONE & IDEMPOTENCE
 * (checkout.session.async_payment_failed)
 * 
 * Environnement hermétique : 0 appel réseau réel, 0 paiement réel, 0 e-mail envoyé.
 * ══════════════════════════════════════════════════════════════════════
 */
describe("Webhook Stripe — Événement checkout.session.async_payment_failed", () => {
    let mockStore: Record<string, Record<string, any>> = {};
    let transactionQueue = Promise.resolve();

    // Mock Firestore en mémoire avec support des transactions et batches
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

        const updateDoc = (col: string, id: string, data: any) => {
            if (!store[col]) store[col] = {};
            store[col][id] = { ...(store[col][id] || {}), ...data };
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

        const createColRef = (colName: string) => ({
            _colName: colName,
            doc: (docId: string) => createDocRef(colName, docId),
            where: vi.fn(() => ({
                limit: vi.fn(() => ({
                    get: vi.fn(async () => {
                        const subDocs = store[colName] || {};
                        const docs = Object.entries(subDocs).map(([id, data]) => ({
                            id,
                            exists: true,
                            data: () => ({ ...data }),
                        }));
                        return { empty: docs.length === 0, docs };
                    }),
                })),
            })),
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
                    forEach: (cb: any) => docs.forEach(cb),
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
                        get: vi.fn(async (docRef: any) => getDoc(docRef._colName, docRef._docId)),
                        set: vi.fn(async (docRef: any, data: any, options?: any) =>
                            setDoc(docRef._colName, docRef._docId, data, options)
                        ),
                        update: vi.fn(async (docRef: any, data: any) =>
                            updateDoc(docRef._colName, docRef._docId, data)
                        ),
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
        // Mock global fetch pour s'assurer qu'aucun appel Brevo externe n'est émis
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ message: "mocked" }),
        });
    });

    it("1. Commande standard : l'échec asynchrone marque la commande en 'payment_failed' sans confirmation payée ni e-mail", async () => {
        const mockDb = createMockDb();
        const sessionId = "cs_test_async_fail_order_123";
        const eventId = "evt_async_failed_1";

        // Commande préexistante en statut pending (en attente de confirmation de paiement)
        mockStore["orders"] = {
            [sessionId]: {
                status: "pending",
                amountTotal: 6999,
                customerEmail: "famille.test@example.com",
            },
        };

        const failedEvent = {
            id: eventId,
            type: "checkout.session.async_payment_failed",
            data: {
                object: {
                    id: sessionId,
                    amount_total: 6999,
                    currency: "eur",
                    payment_status: "unpaid",
                    customer_email: "famille.test@example.com",
                    last_payment_error: {
                        message: "Le prélèvement bancaire SEPA a été rejeté (fonds insuffisants).",
                    },
                    metadata: {},
                },
            },
        };

        const result = await handleStripeWebhookLogic({
            event: failedEvent,
            db: mockDb,
            stripe: { checkout: { sessions: { listLineItems: vi.fn() } } },
            brevoApiKeyVal: "fake_brevo_key",
            adminAuth: null,
        });

        // 1. Réponse HTTP 200 renvoyée à Stripe pour acquitter la notification
        expect(result.status).toBe(200);
        expect(result.body.handled).toBe("async_payment_failed");

        // 2. La commande est marquée comme échouée et JAMAIS payée
        const updatedOrder = mockStore["orders"][sessionId];
        expect(updatedOrder).toBeDefined();
        expect(updatedOrder.status).toBe("payment_failed");
        expect(updatedOrder.paymentStatus).toBe("failed");
        expect(updatedOrder.lastAsyncPaymentError).toContain("fonds insuffisants");

        // 3. Aucun e-mail de confirmation n'a été expédié via Brevo
        const fetchCalls = (globalThis.fetch as any).mock.calls;
        const brevoEmailCalls = fetchCalls.filter((c: any) =>
            (typeof c[0] === "string" ? c[0] : c[0]?.url || "").includes("smtp/email")
        );
        expect(brevoEmailCalls.length).toBe(0);

        // 4. L'événement est consigné comme traité dans stripe_events pour garantir l'idempotence
        const eventDoc = mockStore["stripe_events"]?.[eventId];
        expect(eventDoc).toBeDefined();
        expect(eventDoc.status).toBe("completed");
        expect(eventDoc.type).toBe("checkout.session.async_payment_failed");
    });

    it("2. Règlement de solde d'une réservation : l'échec asynchrone met à jour la commande d'origine et trace l'anomalie", async () => {
        const mockDb = createMockDb();
        const originalOrderId = "order_reservation_acompte_ok";
        const balanceSessionId = "cs_test_balance_async_fail_456";
        const eventId = "evt_async_failed_balance_2";

        // Commande d'origine avec acompte de 30 € payé, solde en attente
        mockStore["orders"] = {
            [originalOrderId]: {
                status: "deposit_paid",
                isReservation: true,
                depositAmount: 30.00,
                balanceDue: 39.99,
                shippingFeeDue: 4.90,
                totalBalanceDue: 44.89,
                balanceStatus: "pending",
                customerEmail: "famille.acompte@example.com",
            },
        };

        const failedEvent = {
            id: eventId,
            type: "checkout.session.async_payment_failed",
            data: {
                object: {
                    id: balanceSessionId,
                    amount_total: 4489,
                    currency: "eur",
                    payment_status: "unpaid",
                    customer_email: "famille.acompte@example.com",
                    last_payment_error: {
                        message: "Autorisation de paiement asynchrone expirée.",
                    },
                    metadata: {
                        isBalancePayment: "true",
                        originalOrderId: originalOrderId,
                    },
                },
            },
        };

        const result = await handleStripeWebhookLogic({
            event: failedEvent,
            db: mockDb,
            stripe: { checkout: { sessions: { listLineItems: vi.fn() } } },
            brevoApiKeyVal: "fake_brevo_key",
            adminAuth: null,
        });

        expect(result.status).toBe(200);
        expect(result.body.handled).toBe("async_payment_failed");

        // 1. La commande d'origine garde son statut d'acompte mais le solde passe en failed
        const originalOrder = mockStore["orders"][originalOrderId];
        expect(originalOrder.status).toBe("deposit_paid"); // Ne devient JAMAIS paid
        expect(originalOrder.balanceStatus).toBe("failed");
        expect(originalOrder.lastAsyncPaymentError).toContain("expirée");

        // 2. Une entrée dans payment_anomalies est créée pour traçabilité admin
        const anomalyDoc = mockStore["payment_anomalies"]?.[balanceSessionId];
        expect(anomalyDoc).toBeDefined();
        expect(anomalyDoc.type).toBe("async_payment_failed");
        expect(anomalyDoc.orderId).toBe(originalOrderId);
        expect(anomalyDoc.status).toBe("payment_failed");

        // 3. Aucune confirmation Brevo n'est envoyée
        const fetchCalls = (globalThis.fetch as any).mock.calls;
        const emailCalls = fetchCalls.filter((c: any) =>
            (typeof c[0] === "string" ? c[0] : c[0]?.url || "").includes("smtp/email")
        );
        expect(emailCalls.length).toBe(0);
    });

    it("3. Idempotence : un rejeu de l'événement déjà traité retourne immédiatement 200 sans altérer l'état", async () => {
        const mockDb = createMockDb();
        const eventId = "evt_async_failed_already_done";
        const sessionId = "cs_test_session_idempotence";

        // Événement déjà consigné dans stripe_events
        mockStore["stripe_events"] = {
            [eventId]: {
                status: "completed",
                type: "checkout.session.async_payment_failed",
            },
        };
        mockStore["orders"] = {
            [sessionId]: {
                status: "payment_failed",
                paymentStatus: "failed",
            },
        };

        const failedEvent = {
            id: eventId,
            type: "checkout.session.async_payment_failed",
            data: {
                object: {
                    id: sessionId,
                    metadata: {},
                },
            },
        };

        const result = await handleStripeWebhookLogic({
            event: failedEvent,
            db: mockDb,
            stripe: null,
            brevoApiKeyVal: "fake_brevo_key",
            adminAuth: null,
        });

        // Détection de l'événement déjà complété
        expect(result.status).toBe(200);
        expect(result.body.alreadyProcessed).toBe(true);
        expect(result.body.received).toBe(true);

        // L'état de la commande n'a pas été corrompu
        expect(mockStore["orders"][sessionId].status).toBe("payment_failed");
    });
});
