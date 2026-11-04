import { describe, it, expect, vi, beforeEach } from 'vitest';

const {
    buildOrderEmail,
    buildDepositOrderEmail,
    processOrderConfirmationEmail,
} = require("../functions/utils/orderEmail");

describe("Gabarits E-mail Brevo : Intégral vs Réservation avec acompte (Étape 4)", () => {
    let mockStore: Record<string, Record<string, any>> = {};

    const createMockDb = () => {
        const store = mockStore;
        return {
            collection: (colName: string) => ({
                doc: (docId: string) => ({
                    get: vi.fn(async () => {
                        const data = store[colName]?.[docId];
                        return {
                            id: docId,
                            exists: !!data,
                            data: () => (data ? { ...data } : undefined),
                        };
                    }),
                    set: vi.fn(async (data: any, options?: any) => {
                        if (!store[colName]) store[colName] = {};
                        if (options?.merge && store[colName][docId]) {
                            store[colName][docId] = { ...store[colName][docId], ...data };
                        } else {
                            store[colName][docId] = { ...data };
                        }
                    }),
                    collection: (subColName: string) => ({
                        get: vi.fn(async () => ({ empty: true, docs: [] })),
                        doc: (subDocId: string) => ({
                            set: vi.fn(async () => {}),
                        }),
                    }),
                }),
            }),
            runTransaction: vi.fn(async (cb: any) => {
                const transaction = {
                    get: vi.fn(async (ref: any) => {
                        const col = ref._colName || "order_confirmations";
                        const id = ref._docId;
                        const data = store[col]?.[id];
                        return {
                            id,
                            exists: !!data,
                            data: () => (data ? { ...data } : undefined),
                        };
                    }),
                    set: vi.fn(async (ref: any, data: any, options?: any) => {
                        const col = ref._colName || "order_confirmations";
                        const id = ref._docId;
                        if (!store[col]) store[col] = {};
                        if (options?.merge && store[col][id]) {
                            store[col][id] = { ...store[col][id], ...data };
                        } else {
                            store[col][id] = { ...data };
                        }
                    }),
                };
                return await cb(transaction);
            }),
        };
    };

    beforeEach(() => {
        vi.clearAllMocks();
        mockStore = {};
    });

    // ── 1. Gabarit Spécifique Réservation (Acompte 30 €) ──
    describe("Gabarit spécifique Réservation (deposit_paid)", () => {
        it("confirme les 30,00 € reçus, le solde produit de 39,99 €, les frais de port différés de 4,90 € et le total de 44,89 €", () => {
            const { emailSubject, emailHtml } = buildDepositOrderEmail({
                sessionId: "cs_test_deposit_email_1",
                cleanEmail: "client.reservation@example.com",
                customerName: "Camille Bernard",
                items: [{ name: "Acompte réservation - La boîte à histoires naaya (30 €)", price: 30.00, quantity: 1 }],
                customStory: null,
                depositAmount: 30.00,
                balanceDue: 39.99,
                shippingFeeDue: 4.90,
                totalBalanceDue: 44.89,
            });

            // Sujet adapté à la réservation
            expect(emailSubject).toContain("Confirmation de votre réservation naaya");
            expect(emailSubject).toContain("Acompte bien reçu");

            // Confirmation des 30,00 € d'acompte reçus
            expect(emailHtml).toContain("30,00 €");
            expect(emailHtml).toContain("Merci pour votre réservation");
            expect(emailHtml).toContain("acompte de <strong>30,00 €</strong> a bien été reçu et validé");

            // Solde produit restant dû de 39,99 €
            expect(emailHtml).toContain("Solde produit restant dû");
            expect(emailHtml).toContain("39,99 €");

            // Frais de livraison différés de 4,90 € et total 44,89 €
            expect(emailHtml).toContain("Frais de livraison applicables (différés)");
            expect(emailHtml).toContain("4,90 €");
            expect(emailHtml).toContain("Total du solde à régler ultérieurement");
            expect(emailHtml).toContain("44,89 €");
        });

        it("explique l'envoi du lien à confirmation de production, le délai de 30 jours et qu'aucun prélèvement automatique n'a lieu", () => {
            const { emailHtml } = buildDepositOrderEmail({
                sessionId: "cs_test_deposit_email_2",
                cleanEmail: "client.reservation@example.com",
                customerName: "Camille Bernard",
                items: [{ name: "Acompte réservation", price: 30.00, quantity: 1 }],
                customStory: null,
            });

            // Lien envoyé à confirmation de production
            expect(emailHtml).toContain("Dès que la production de votre conteuse est confirmée dans notre atelier, nous vous enverrons un e-mail dédié contenant votre lien de paiement");

            // Règlement sous 30 jours suivant la notification
            expect(emailHtml).toContain("30 jours");
            expect(emailHtml).toContain("suivant cette notification pour régler le solde");

            // Aucun prélèvement automatique
            expect(emailHtml).toContain("Aucun prélèvement automatique");
            expect(emailHtml).toContain("Votre carte ne sera jamais débitée automatiquement");
        });

        it("ne promet ni expédition sous 24-48h ni priorité de fabrication", () => {
            const { emailHtml } = buildDepositOrderEmail({
                sessionId: "cs_test_deposit_email_3",
                cleanEmail: "client.reservation@example.com",
                customerName: "Camille Bernard",
                items: [{ name: "Acompte réservation", price: 30.00, quantity: 1 }],
                customStory: null,
            });

            // Absence totale de promesses indues pour les réservations
            expect(emailHtml).not.toContain("24 à 48 heures");
            expect(emailHtml).not.toContain("24-48");
            expect(emailHtml).not.toContain("priorité de fabrication");
            expect(emailHtml).not.toContain("prioritaire");
        });
    });

    // ── 2. Gabarit Commande Intégrale (Préservation stricte) ──
    describe("Gabarit standard Commande Intégrale (paid)", () => {
        it("préserve le gabarit intégral classique (expédition 24-48h, sans mention d'acompte ni de solde de 39,99 €)", () => {
            const { emailSubject, emailHtml } = buildOrderEmail({
                sessionId: "cs_test_integral_email_1",
                cleanEmail: "client.integral@example.com",
                customerName: "Alice Dupont",
                items: [{ name: "La Boîte à Histoires naaya", price: 69.99, quantity: 1 }],
                customStory: null,
                orderStatus: "paid",
            });

            // Sujet classique de commande
            expect(emailSubject).toBe("✨ Confirmation de votre commande naaya");

            // Contenu classique d'expédition immédiate
            expect(emailHtml).toContain("Merci pour votre commande !");
            expect(emailHtml).toContain("Votre conteuse est inspectée et assemblée sous 24 à 48 heures");

            // Aucune notion de réservation
            expect(emailHtml).not.toContain("acompte");
            expect(emailHtml).not.toContain("39,99");
            expect(emailHtml).not.toContain("Solde produit restant dû");
            expect(emailHtml).not.toContain("30 jours");
            expect(emailHtml).not.toContain("Aucun prélèvement automatique");
        });
    });

    // ── 3. Aiguillage automatique via buildOrderEmail ──
    describe("Aiguillage automatique des templates", () => {
        it("utilise le gabarit d'acompte si orderStatus === 'deposit_paid'", () => {
            const { emailSubject, emailHtml } = buildOrderEmail({
                sessionId: "cs_test_status_deposit",
                cleanEmail: "client@test.com",
                items: [{ name: "Produit naaya", price: 30.00, quantity: 1 }],
                orderStatus: "deposit_paid",
            });

            expect(emailSubject).toContain("Confirmation de votre réservation");
            expect(emailHtml).toContain("Acompte réglé aujourd'hui");
            expect(emailHtml).not.toContain("24 à 48 heures");
        });

        it("utilise le gabarit d'acompte si l'article est 'acompte-boite-naaya'", () => {
            const { emailSubject, emailHtml } = buildOrderEmail({
                sessionId: "cs_test_item_deposit",
                cleanEmail: "client@test.com",
                items: [{ id: "acompte-boite-naaya", name: "Acompte réservation", price: 30.00, quantity: 1 }],
            });

            expect(emailSubject).toContain("Confirmation de votre réservation");
            expect(emailHtml).toContain("39,99 €");
            expect(emailHtml).not.toContain("24 à 48 heures");
        });

        it("utilise le gabarit intégral si orderStatus === 'paid' et article normal", () => {
            const { emailSubject, emailHtml } = buildOrderEmail({
                sessionId: "cs_test_integral_full",
                cleanEmail: "client@test.com",
                items: [{ id: "boite-histoire-naaya", name: "La Boîte à Histoires naaya", price: 69.99, quantity: 1 }],
                orderStatus: "paid",
            });

            expect(emailSubject).toContain("Confirmation de votre commande");
            expect(emailHtml).toContain("24 à 48 heures");
            expect(emailHtml).not.toContain("39,99 €");
        });
    });

    // ── 4. Intégration complète avec processOrderConfirmationEmail ──
    describe("Expédition transactionnelle via processOrderConfirmationEmail", () => {
        it("transmet à Brevo le gabarit d'acompte lorsque la commande en base est deposit_paid", async () => {
            const mockDb = createMockDb();
            const sessionId = "cs_test_brevo_deposit_send";

            // Enregistrement de la commande préalable par le webhook
            mockStore["orders"] = {
                [sessionId]: {
                    status: "deposit_paid",
                    isReservation: true,
                    depositAmount: 30.00,
                    balanceDue: 39.99,
                    shippingFeeDue: 4.90,
                    totalBalanceDue: 44.89,
                },
            };

            let capturedPayload: any = null;
            vi.spyOn(globalThis, "fetch").mockImplementation(async (url: any, options: any) => {
                capturedPayload = JSON.parse(options.body);
                return {
                    ok: true,
                    status: 200,
                    json: async () => ({ messageId: "brevo-deposit-msg-ok" }),
                } as Response;
            });

            const result = await processOrderConfirmationEmail({
                brevoApiKey: "fake_brevo_key",
                sessionId,
                customerEmail: "famille.acompte@test.com",
                customerName: "Jeanne Doe",
                amountTotal: 3000,
                items: [{ name: "Acompte réservation", price: 30.00, quantity: 1 }],
                customStory: null,
                db: mockDb as any,
            });

            expect(result.success).toBe(true);
            expect(capturedPayload).toBeDefined();
            expect(capturedPayload.subject).toContain("Confirmation de votre réservation");
            expect(capturedPayload.htmlContent).toContain("30,00 €");
            expect(capturedPayload.htmlContent).toContain("39,99 €");
            expect(capturedPayload.htmlContent).toContain("4,90 €");
            expect(capturedPayload.htmlContent).toContain("30 jours");
            expect(capturedPayload.htmlContent).toContain("Aucun prélèvement automatique");
            expect(capturedPayload.htmlContent).not.toContain("24 à 48 heures");
        });
    });
});
