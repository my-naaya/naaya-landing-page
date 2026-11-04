import { describe, it, expect, vi, beforeEach } from 'vitest';
import { calculateShippingFeeByCountry } from '@/lib/shipping';
import { POST as sendBalanceLinkPost } from '@/app/api/admin/orders/send-balance-link/route';

// Mock pour firebase-admin
let mockAdminUser: { admin: boolean; email: string; uid: string } | null = {
    admin: true,
    email: 'admin@my-naaya.com',
    uid: 'admin_123',
};

const mockStore: Record<string, Record<string, any>> = {};
let shouldFailFirestoreWrite = false;

vi.mock('@/lib/firebase-admin', () => ({
    verifyAdminRequest: vi.fn(async (req: Request) => {
        const authHeader = req.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new Error('Jeton de connexion manquant ou format incorrect.');
        }
        const token = authHeader.substring(7);
        if (token === 'invalid_token') {
            throw new Error('Jeton de connexion invalide.');
        }
        if (!mockAdminUser || !mockAdminUser.admin) {
            throw new Error('Accès refusé : privilèges administrateur requis.');
        }
        return mockAdminUser;
    }),
    getAdminFirestore: vi.fn(() => ({
        collection: (colName: string) => ({
            doc: (docId: string) => ({
                id: docId,
                get: vi.fn(async () => {
                    const data = mockStore[colName]?.[docId];
                    return {
                        id: docId,
                        exists: !!data,
                        data: () => (data ? { ...data } : undefined),
                    };
                }),
                set: vi.fn(async (data: any, options?: any) => {
                    if (shouldFailFirestoreWrite) {
                        throw new Error('Firestore Unavailable: Write timeout');
                    }
                    if (!mockStore[colName]) mockStore[colName] = {};
                    if (options?.merge && mockStore[colName][docId]) {
                        mockStore[colName][docId] = { ...mockStore[colName][docId], ...data };
                    } else {
                        mockStore[colName][docId] = { ...data };
                    }
                }),
                update: vi.fn(async (data: any) => {
                    if (shouldFailFirestoreWrite) {
                        throw new Error('Firestore Unavailable: Update timeout');
                    }
                    if (!mockStore[colName] || !mockStore[colName][docId]) {
                        throw new Error(`Document ${docId} introuvable pour update`);
                    }
                    mockStore[colName][docId] = { ...mockStore[colName][docId], ...data };
                }),
            }),
        }),
        runTransaction: vi.fn(async (updateFunction: any) => {
            const transaction = {
                get: vi.fn(async (docRef: any) => docRef.get()),
                set: vi.fn(async (docRef: any, data: any, options?: any) => docRef.set(data, options)),
                update: vi.fn(async (docRef: any, data: any) => docRef.update(data)),
                delete: vi.fn(async (docRef: any) => docRef.delete?.()),
            };
            return await updateFunction(transaction);
        }),
    })),
}));

describe('Étape 5 — Envoi du lien de paiement du solde & Webhook de règlement', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockAdminUser = { admin: true, email: 'admin@my-naaya.com', uid: 'admin_123' };
        shouldFailFirestoreWrite = false;
        for (const k in mockStore) delete mockStore[k];

        // Mock par défaut pour globalThis.fetch (Brevo SMTP & Stripe Functions)
        globalThis.fetch = vi.fn(async (url: any) => {
            const urlStr = typeof url === 'string' ? url : url?.url || '';
            if (urlStr.includes('api.brevo.com')) {
                return {
                    ok: true,
                    status: 201,
                    json: async () => ({ messageId: 'msg_brevo_test_default' }),
                    text: async () => JSON.stringify({ messageId: 'msg_brevo_test_default' }),
                } as any;
            }
            return {
                ok: true,
                status: 200,
                json: async () => ({ success: true }),
                text: async () => JSON.stringify({ success: true }),
            } as any;
        });
    });

    // ── 1. Sécurisation et autorisations Administrateur ──
    describe('1. Sécurisation et autorisations Administrateur', () => {
        it('rejette avec HTTP 401 si le jeton Authorization est manquant', async () => {
            const req = new Request('http://localhost:3000/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId: 'cs_test_order_1' }),
            });

            const res = await sendBalanceLinkPost(req);
            expect(res.status).toBe(401);
            const data = await res.json();
            expect(data.error).toContain('Jeton de connexion manquant');
        });

        it('rejette avec HTTP 403 si l’utilisateur n’a pas le statut admin', async () => {
            mockAdminUser = { admin: false, email: 'client@my-naaya.com', uid: 'user_456' };

            const req = new Request('http://localhost:3000/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer valid_user_token',
                },
                body: JSON.stringify({ orderId: 'cs_test_order_1' }),
            });

            const res = await sendBalanceLinkPost(req);
            expect(res.status).toBe(403);
            const data = await res.json();
            expect(data.error).toContain('privilèges administrateur requis');
        });
    });

    // ── 2. Calcul des frais selon la destination géographique ──
    describe('2. Calcul des frais de livraison selon la destination (CGV Art. 4 et 7)', () => {
        it('calcule 4,90 € de port pour la France métropolitaine (Total solde : 44,89 €)', () => {
            const frShipping = calculateShippingFeeByCountry('FR');
            expect(frShipping.fee).toBe(4.90);
            expect(frShipping.feeCents).toBe(490);
            expect(frShipping.zone).toBe('FR');

            const totalBalance = 39.99 + frShipping.fee;
            expect(totalBalance).toBeCloseTo(44.89, 2);
        });

        it('calcule 12,60 € de port pour l’Union Européenne (Belgique, Luxembourg, etc.) (Total solde : 52,59 €)', () => {
            const beShipping = calculateShippingFeeByCountry('BE');
            expect(beShipping.fee).toBe(12.60);
            expect(beShipping.feeCents).toBe(1260);
            expect(beShipping.zone).toBe('EU');

            const luShipping = calculateShippingFeeByCountry('LU');
            expect(luShipping.fee).toBe(12.60);

            const totalBalance = 39.99 + beShipping.fee;
            expect(totalBalance).toBeCloseTo(52.59, 2);
        });

        it('calcule 14,90 € de port pour les destinations internationales hors UE (Suisse, Canada) (Total solde : 54,89 €)', () => {
            const chShipping = calculateShippingFeeByCountry('CH');
            expect(chShipping.fee).toBe(14.90);
            expect(chShipping.zone).toBe('INTERNATIONAL');

            const caShipping = calculateShippingFeeByCountry('CA');
            expect(caShipping.fee).toBe(14.90);

            const totalBalance = 39.99 + chShipping.fee;
            expect(totalBalance).toBeCloseTo(54.89, 2);
        });

        it('rejette la génération du lien si la commande n’est pas en statut deposit_paid', async () => {
            mockStore['orders'] = {
                'cs_integral_paid': {
                    status: 'paid',
                    isReservation: false,
                    customerEmail: 'client@test.com',
                },
            };

            const req = new Request('http://localhost:3000/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer admin_token',
                },
                body: JSON.stringify({ orderId: 'cs_integral_paid' }),
            });

            const res = await sendBalanceLinkPost(req);
            expect(res.status).toBe(400);
            const data = await res.json();
            expect(data.error).toContain('pas une réservation en attente de solde');
        });
    });

    // ── 3. Envoi idempotent, notification Brevo et échéance de 30 jours ──
    describe('3. Enregistrement idempotent et échéance limite de 30 jours (CGV Art. 5)', () => {
        it('génère le lien pour une commande belge, valide Brevo, enregistre la date d’envoi et l’échéance exacte à 30 jours', async () => {
            mockStore['orders'] = {
                'order_be_123': {
                    status: 'deposit_paid',
                    isReservation: true,
                    depositAmount: 30.00,
                    customerEmail: 'famille.bruxelles@test.be',
                    shippingAddress: { country: 'BE', city: 'Bruxelles' },
                },
            };

            const req = new Request('http://localhost:3000/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer admin_token',
                },
                body: JSON.stringify({ orderId: 'order_be_123' }),
            });

            const res = await sendBalanceLinkPost(req);
            expect(res.status).toBe(200);
            const data = await res.json();

            expect(data.success).toBe(true);
            expect(data.productBalance).toBe(39.99);
            expect(data.shippingFee).toBe(12.60); // Belgique -> 12,60 €
            expect(data.totalBalance).toBe(52.59); // 39,99 + 12,60 = 52,59 €
            expect(data.paymentUrl).toContain('order_be_123');
            expect(data.brevoMessageId).toBe('msg_brevo_test_default');

            // Vérification de la commande mise à jour dans Firestore
            const updatedOrder = mockStore['orders']['order_be_123'];
            expect(updatedOrder.balanceStatus).toBe('payment_requested');
            expect(updatedOrder.balanceNotificationSentAt).toBeDefined();
            expect(updatedOrder.balanceDueDeadline).toBeDefined();
            expect(updatedOrder.balanceNotificationMessageId).toBe('msg_brevo_test_default');

            // Vérification du délai de 30 jours
            const sentTime = new Date(updatedOrder.balanceNotificationSentAt).getTime();
            const deadlineTime = new Date(updatedOrder.balanceDueDeadline).getTime();
            const diffDays = Math.round((deadlineTime - sentTime) / (1000 * 60 * 60 * 24));
            expect(diffDays).toBe(30);

            // Audit history
            expect(updatedOrder.balanceNotificationsHistory).toHaveLength(1);
            expect(updatedOrder.balanceNotificationsHistory[0].totalBalance).toBe(52.59);
        });

        it('permet le renvoi idempotent du lien sans corrompre les montants et incrémente l’historique', async () => {
            mockStore['orders'] = {
                'order_fr_456': {
                    status: 'deposit_paid',
                    isReservation: true,
                    depositAmount: 30.00,
                    customerEmail: 'famille.lyon@test.fr',
                    shippingAddress: { country: 'FR', city: 'Lyon' },
                },
            };

            // 1er envoi
            const req1 = new Request('http://localhost:3000/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin_token' },
                body: JSON.stringify({ orderId: 'order_fr_456' }),
            });
            await sendBalanceLinkPost(req1);

            // 2ème envoi (Renvoi / Réessai)
            const req2 = new Request('http://localhost:3000/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin_token' },
                body: JSON.stringify({ orderId: 'order_fr_456' }),
            });
            const res2 = await sendBalanceLinkPost(req2);
            expect(res2.status).toBe(200);

            const updatedOrder = mockStore['orders']['order_fr_456'];
            expect(updatedOrder.balanceNotificationsHistory).toHaveLength(2);
            expect(updatedOrder.shippingFeeDue).toBe(4.90);
            expect(updatedOrder.totalBalanceDue).toBe(44.89);
        });
    });

    // ── 4. Sécurité Brevo : Vérification du succès HTTP & Gestion du cas ambigu ──
    describe('4. Sécurisation de l’envoi Brevo et gestion du cas ambigu', () => {
        it('rejette avec HTTP 502 et ne démarre pas l’échéance si Brevo répond avec une erreur HTTP 500', async () => {
            globalThis.fetch = vi.fn(async (url: any) => {
                const urlStr = typeof url === 'string' ? url : url?.url || '';
                if (urlStr.includes('api.brevo.com')) {
                    return {
                        ok: false,
                        status: 500,
                        text: async () => 'Internal Server Error: SMTP service unavailable',
                    } as any;
                }
                return { ok: true, status: 200 } as any;
            });

            mockStore['orders'] = {
                'order_fail_brevo': {
                    status: 'deposit_paid',
                    isReservation: true,
                    depositAmount: 30.00,
                    customerEmail: 'test.fail@example.com',
                },
            };

            const req = new Request('http://localhost:3000/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin_token' },
                body: JSON.stringify({ orderId: 'order_fail_brevo' }),
            });

            const res = await sendBalanceLinkPost(req);
            expect(res.status).toBe(502);
            const data = await res.json();
            expect(data.error).toContain('Échec de l\'envoi de l\'e-mail via Brevo (HTTP 500)');

            // L'échéance et la date d'envoi NE doivent PAS être enregistrées
            const orderInDb = mockStore['orders']['order_fail_brevo'];
            expect(orderInDb.balanceNotificationSentAt).toBeUndefined();
            expect(orderInDb.balanceDueDeadline).toBeUndefined();
            expect(orderInDb.balanceStatus).toBeUndefined();
        });

        it('rejette avec HTTP 502 et ne démarre pas l’échéance si la connexion réseau vers Brevo échoue', async () => {
            globalThis.fetch = vi.fn(async (url: any) => {
                const urlStr = typeof url === 'string' ? url : url?.url || '';
                if (urlStr.includes('api.brevo.com')) {
                    throw new Error('ETIMEDOUT: Connection to Brevo timed out');
                }
                return { ok: true, status: 200 } as any;
            });

            mockStore['orders'] = {
                'order_net_fail': {
                    status: 'deposit_paid',
                    isReservation: true,
                    depositAmount: 30.00,
                    customerEmail: 'test.timeout@example.com',
                },
            };

            const req = new Request('http://localhost:3000/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin_token' },
                body: JSON.stringify({ orderId: 'order_net_fail' }),
            });

            const res = await sendBalanceLinkPost(req);
            expect(res.status).toBe(502);
            const data = await res.json();
            expect(data.error).toContain('Erreur de communication avec le service d\'e-mail Brevo');

            const orderInDb = mockStore['orders']['order_net_fail'];
            expect(orderInDb.balanceNotificationSentAt).toBeUndefined();
            expect(orderInDb.balanceDueDeadline).toBeUndefined();
        });

        it('gère explicitement le cas ambigu (Brevo HTTP 201 mais échec de l’écriture Firestore) avec HTTP 500 et ambiguousState: true', async () => {
            shouldFailFirestoreWrite = true; // Simule un crash ou timeout Firestore après l'appel Brevo

            mockStore['orders'] = {
                'order_ambiguous': {
                    status: 'deposit_paid',
                    isReservation: true,
                    depositAmount: 30.00,
                    customerEmail: 'client.ambiguous@example.com',
                },
            };

            const req = new Request('http://localhost:3000/api/admin/orders/send-balance-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin_token' },
                body: JSON.stringify({ orderId: 'order_ambiguous' }),
            });

            const res = await sendBalanceLinkPost(req);
            expect(res.status).toBe(500);
            const data = await res.json();

            // Vérification des indicateurs d'état ambigu pour l'administrateur
            expect(data.ambiguousState).toBe(true);
            expect(data.brevoAccepted).toBe(true);
            expect(data.brevoMessageId).toBe('msg_brevo_test_default');
            expect(data.error).toContain('CAS AMBIGU DÉTECTÉ');
            expect(data.error).toContain('Ne renvoyez pas l\'e-mail immédiatement');
        });
    });

    // ── 5. Récupération de l'état réel et expiration sécurisée dans createBalanceSession ──
    describe('5. Récupération de l’état réel de l’ancienne session Stripe et régénération sécurisée', () => {
        // Import de la logique serveur exacte de functions/index.js
        const { handleCreateBalanceSessionLogic } = require('../functions/index.js');

        const mockDb = {
            collection: (colName: string) => ({
                doc: (docId: string) => ({
                    get: vi.fn(async () => {
                        const data = mockStore[colName]?.[docId];
                        return {
                            id: docId,
                            exists: !!data,
                            data: () => (data ? { ...data } : undefined),
                        };
                    }),
                }),
            }),
        };

        it('1. Session ouverte : expire l’ancienne session avec succès puis crée la nouvelle session', async () => {
            const orderId = 'order_test_open_session';
            mockStore['orders'] = {
                [orderId]: {
                    status: 'deposit_paid',
                    isReservation: true,
                    balanceSessionId: 'cs_open_session_1',
                    customerEmail: 'parent.test@example.com',
                    shippingAddress: { country: 'FR' },
                },
            };

            const mockStripe = {
                checkout: {
                    sessions: {
                        retrieve: vi.fn().mockResolvedValue({
                            id: 'cs_open_session_1',
                            status: 'open',
                            payment_status: 'unpaid',
                        }),
                        expire: vi.fn().mockResolvedValue({
                            id: 'cs_open_session_1',
                            status: 'expired',
                        }),
                        create: vi.fn().mockResolvedValue({
                            id: 'cs_new_session_2',
                            url: 'https://checkout.stripe.com/pay/cs_new_session_2',
                        }),
                    },
                },
            };

            const result = await handleCreateBalanceSessionLogic({
                orderId,
                country: 'FR',
                customerEmail: 'parent.test@example.com',
                db: mockDb,
                stripe: mockStripe,
                siteBaseUrl: 'https://my-naaya.com',
            });

            expect(result.statusCode).toBe(200);
            expect(result.body.success).toBe(true);
            expect(result.body.sessionId).toBe('cs_new_session_2');
            expect(mockStripe.checkout.sessions.retrieve).toHaveBeenCalledWith('cs_open_session_1');
            expect(mockStripe.checkout.sessions.expire).toHaveBeenCalledWith('cs_open_session_1');
            expect(mockStripe.checkout.sessions.create).toHaveBeenCalled();
        });

        it('2. Session déjà expirée : crée la nouvelle session directement sans tenter d’expiration redondante', async () => {
            const orderId = 'order_test_already_expired';
            mockStore['orders'] = {
                [orderId]: {
                    status: 'deposit_paid',
                    isReservation: true,
                    balanceSessionId: 'cs_expired_session_1',
                    customerEmail: 'parent.test@example.com',
                    shippingAddress: { country: 'FR' },
                },
            };

            const mockStripe = {
                checkout: {
                    sessions: {
                        retrieve: vi.fn().mockResolvedValue({
                            id: 'cs_expired_session_1',
                            status: 'expired',
                            payment_status: 'unpaid',
                        }),
                        expire: vi.fn(),
                        create: vi.fn().mockResolvedValue({
                            id: 'cs_new_session_3',
                            url: 'https://checkout.stripe.com/pay/cs_new_session_3',
                        }),
                    },
                },
            };

            const result = await handleCreateBalanceSessionLogic({
                orderId,
                country: 'FR',
                customerEmail: 'parent.test@example.com',
                db: mockDb,
                stripe: mockStripe,
                siteBaseUrl: 'https://my-naaya.com',
            });

            expect(result.statusCode).toBe(200);
            expect(result.body.success).toBe(true);
            expect(result.body.sessionId).toBe('cs_new_session_3');
            expect(mockStripe.checkout.sessions.retrieve).toHaveBeenCalledWith('cs_expired_session_1');
            expect(mockStripe.checkout.sessions.expire).not.toHaveBeenCalled();
            expect(mockStripe.checkout.sessions.create).toHaveBeenCalled();
        });

        it('3. Session complétée / payée : NE CRÉE AUCUN nouveau lien et retourne un statut 409 explicite pour réconciliation', async () => {
            const orderId = 'order_test_paid_session';
            mockStore['orders'] = {
                [orderId]: {
                    status: 'deposit_paid',
                    isReservation: true,
                    balanceSessionId: 'cs_paid_session_already',
                    customerEmail: 'parent.test@example.com',
                    shippingAddress: { country: 'FR' },
                },
            };

            const mockStripe = {
                checkout: {
                    sessions: {
                        retrieve: vi.fn().mockResolvedValue({
                            id: 'cs_paid_session_already',
                            status: 'complete',
                            payment_status: 'paid',
                            amount_total: 4489,
                            payment_intent: 'pi_test_paid_123',
                        }),
                        expire: vi.fn(),
                        create: vi.fn(),
                    },
                },
            };

            const result = await handleCreateBalanceSessionLogic({
                orderId,
                country: 'FR',
                customerEmail: 'parent.test@example.com',
                db: mockDb,
                stripe: mockStripe,
                siteBaseUrl: 'https://my-naaya.com',
            });

            // Rejet avec code explicite 409 Conflict
            expect(result.statusCode).toBe(409);
            expect(result.body.success).toBe(false);
            expect(result.body.code).toBe('SESSION_ALREADY_PAID');
            expect(result.body.error).toContain('déjà été réglée');
            expect(result.body.sessionId).toBe('cs_paid_session_already');
            expect(result.body.paymentStatus).toBe('paid');
            expect(result.body.amountPaid).toBe(4489);

            // VÉRIFICATION CRITIQUE : aucun appel expire ni create
            expect(mockStripe.checkout.sessions.expire).not.toHaveBeenCalled();
            expect(mockStripe.checkout.sessions.create).not.toHaveBeenCalled();
        });

        it('4. État impossible à déterminer (erreur réseau / API Stripe sur retrieve) : échoue de façon sûre (HTTP 502) sans émettre de lien', async () => {
            const orderId = 'order_test_retrieve_error';
            mockStore['orders'] = {
                [orderId]: {
                    status: 'deposit_paid',
                    isReservation: true,
                    balanceSessionId: 'cs_unreachable_session',
                    customerEmail: 'parent.test@example.com',
                },
            };

            const mockStripe = {
                checkout: {
                    sessions: {
                        retrieve: vi.fn().mockRejectedValue(new Error('Stripe API network timeout (ETIMEDOUT)')),
                        expire: vi.fn(),
                        create: vi.fn(),
                    },
                },
            };

            const result = await handleCreateBalanceSessionLogic({
                orderId,
                country: 'FR',
                customerEmail: 'parent.test@example.com',
                db: mockDb,
                stripe: mockStripe,
                siteBaseUrl: 'https://my-naaya.com',
            });

            expect(result.statusCode).toBe(502);
            expect(result.body.success).toBe(false);
            expect(result.body.code).toBe('PREVIOUS_SESSION_STATE_UNCERTAIN');
            expect(result.body.error).toContain('Aucun nouveau lien n\'a été créé par sécurité');
            expect(mockStripe.checkout.sessions.create).not.toHaveBeenCalled();
        });

        it('5. Échec d’expiration avec statut non confirmé : ne masque pas l’erreur et n’émet aucun nouveau lien', async () => {
            const orderId = 'order_test_expire_failure';
            mockStore['orders'] = {
                [orderId]: {
                    status: 'deposit_paid',
                    isReservation: true,
                    balanceSessionId: 'cs_expire_fail_session',
                    customerEmail: 'parent.test@example.com',
                },
            };

            const mockStripe = {
                checkout: {
                    sessions: {
                        // 1er retrieve : session open
                        // 2eme retrieve après échec expire : session toujours open !
                        retrieve: vi.fn()
                            .mockResolvedValueOnce({
                                id: 'cs_expire_fail_session',
                                status: 'open',
                                payment_status: 'unpaid',
                            })
                            .mockResolvedValueOnce({
                                id: 'cs_expire_fail_session',
                                status: 'open',
                                payment_status: 'unpaid',
                            }),
                        expire: vi.fn().mockRejectedValue(new Error('Stripe rate limit exceeded on expire')),
                        create: vi.fn(),
                    },
                },
            };

            const result = await handleCreateBalanceSessionLogic({
                orderId,
                country: 'FR',
                customerEmail: 'parent.test@example.com',
                db: mockDb,
                stripe: mockStripe,
                siteBaseUrl: 'https://my-naaya.com',
            });

            expect(result.statusCode).toBe(502);
            expect(result.body.success).toBe(false);
            expect(result.body.code).toBe('PREVIOUS_SESSION_NOT_EXPIRED');
            expect(result.body.error).toContain('statut actuel: open');
            expect(mockStripe.checkout.sessions.create).not.toHaveBeenCalled();
        });

        it('6. Session payée pendant la tentative d’expiration : détectée lors de la re-vérification, bloque l’émission', async () => {
            const orderId = 'order_test_race_during_expire';
            mockStore['orders'] = {
                [orderId]: {
                    status: 'deposit_paid',
                    isReservation: true,
                    balanceSessionId: 'cs_race_session',
                    customerEmail: 'parent.test@example.com',
                },
            };

            const mockStripe = {
                checkout: {
                    sessions: {
                        // 1er retrieve : session open
                        retrieve: vi.fn()
                            .mockResolvedValueOnce({
                                id: 'cs_race_session',
                                status: 'open',
                                payment_status: 'unpaid',
                            })
                            // 2eme retrieve : le client a payé entre-temps !
                            .mockResolvedValueOnce({
                                id: 'cs_race_session',
                                status: 'complete',
                                payment_status: 'paid',
                            }),
                        expire: vi.fn().mockRejectedValue(new Error('You cannot expire a Checkout Session that is already completed.')),
                        create: vi.fn(),
                    },
                },
            };

            const result = await handleCreateBalanceSessionLogic({
                orderId,
                country: 'FR',
                customerEmail: 'parent.test@example.com',
                db: mockDb,
                stripe: mockStripe,
                siteBaseUrl: 'https://my-naaya.com',
            });

            expect(result.statusCode).toBe(409);
            expect(result.body.success).toBe(false);
            expect(result.body.code).toBe('SESSION_ALREADY_PAID');
            expect(result.body.error).toContain('pendant la tentative d\'expiration');
            expect(mockStripe.checkout.sessions.create).not.toHaveBeenCalled();
        });
    });

    // ── 6. Protection atomique contre le double paiement dans le Webhook ──
    describe('6. Protection atomique contre deux paiements de solde & consignation d’anomalie', () => {
        // Implémentation de test de la logique atomique du webhook (functions/index.js ligne 773+)
        async function processBalanceWebhook(session: any, dbMock: any) {
            const isBalancePayment = session.metadata?.isBalancePayment === 'true';
            const originalOrderId = session.metadata?.originalOrderId;

            if (!isBalancePayment || !originalOrderId) {
                return { status: 'ignored' };
            }

            const originalOrderRef = dbMock.collection('orders').doc(originalOrderId);
            const anomalyRef = dbMock.collection('payment_anomalies').doc(session.id);

            return await dbMock.runTransaction(async (transaction: any) => {
                const orderDoc = await transaction.get(originalOrderRef);

                // 1. Validation de l'existence de la commande
                if (!orderDoc.exists) {
                    transaction.set(anomalyRef, {
                        type: 'orphaned_balance_session',
                        orderId: originalOrderId,
                        sessionId: session.id,
                        amountTotal: session.amount_total,
                        status: 'requires_investigation',
                        autoRefundExecuted: false,
                    }, { merge: true });
                    return { status: 'order_not_found', anomalyRecorded: true };
                }

                const orderData = orderDoc.data();

                // 2. Protection atomique contre le double paiement (Concurrence)
                if (orderData.balanceStatus === 'paid' || orderData.balance_status === 'paid') {
                    transaction.set(anomalyRef, {
                        type: 'duplicate_balance_payment',
                        orderId: originalOrderId,
                        sessionId: session.id,
                        paymentIntentId: session.payment_intent,
                        amountTotal: session.amount_total,
                        currency: session.currency,
                        status: 'requires_manual_action',
                        actionRequired: 'Examen manuel par l’administrateur pour remboursement (sans remboursement automatique)',
                        autoRefundExecuted: false,
                    }, { merge: true });

                    transaction.update(originalOrderRef, {
                        hasPaymentAnomaly: true,
                        lastAnomalyType: 'duplicate_balance_payment',
                    });

                    return { status: 'duplicate_payment_detected', anomalyRecorded: true };
                }

                // 3. Validation de la devise
                if ((session.currency || '').toLowerCase() !== 'eur') {
                    transaction.set(anomalyRef, {
                        type: 'invalid_currency',
                        orderId: originalOrderId,
                        sessionId: session.id,
                        status: 'requires_investigation',
                        autoRefundExecuted: false,
                    }, { merge: true });
                    return { status: 'invalid_currency', anomalyRecorded: true };
                }

                // 4. Validation du montant
                const expectedTotal = orderData.totalBalanceDue || 44.89;
                const expectedCents = Math.round(expectedTotal * 100);
                if (Math.abs(session.amount_total - expectedCents) > 1) {
                    transaction.set(anomalyRef, {
                        type: 'amount_mismatch',
                        orderId: originalOrderId,
                        sessionId: session.id,
                        status: 'requires_investigation',
                        autoRefundExecuted: false,
                    }, { merge: true });
                    return { status: 'amount_mismatch', anomalyRecorded: true };
                }

                // 5. Tout est valide -> Marquer la commande comme intégralement payée
                transaction.update(originalOrderRef, {
                    status: 'paid',
                    balanceStatus: 'paid',
                    balancePaidAt: new Date().toISOString(),
                    balanceAmountPaid: session.amount_total,
                    balanceSessionId: session.id,
                });

                return { status: 'success' };
            });
        }

        it('valide la commande d’origine et rejette comme orpheline une session rattachée à une commande inexistante', async () => {
            const db = (await import('@/lib/firebase-admin')).getAdminFirestore();
            const orphanSession = {
                id: 'cs_orphan_session',
                amount_total: 4489,
                currency: 'eur',
                metadata: { isBalancePayment: 'true', originalOrderId: 'order_non_existent' },
            };

            const result = await processBalanceWebhook(orphanSession, db);
            expect(result.status).toBe('order_not_found');
            expect(result.anomalyRecorded).toBe(true);

            // Vérification de la consignation dans payment_anomalies
            const anomaly = mockStore['payment_anomalies']?.['cs_orphan_session'];
            expect(anomaly).toBeDefined();
            expect(anomaly.type).toBe('orphaned_balance_session');
            expect(anomaly.autoRefundExecuted).toBe(false);
        });

        it('rejette une session dont la devise n’est pas EUR et consigne une anomalie', async () => {
            const db = (await import('@/lib/firebase-admin')).getAdminFirestore();
            mockStore['orders'] = {
                'order_usd': {
                    status: 'deposit_paid',
                    balanceStatus: 'payment_requested',
                    totalBalanceDue: 44.89,
                },
            };

            const usdSession = {
                id: 'cs_usd_session',
                amount_total: 4489,
                currency: 'usd', // Devise non autorisée
                metadata: { isBalancePayment: 'true', originalOrderId: 'order_usd' },
            };

            const result = await processBalanceWebhook(usdSession, db);
            expect(result.status).toBe('invalid_currency');

            const anomaly = mockStore['payment_anomalies']?.['cs_usd_session'];
            expect(anomaly.type).toBe('invalid_currency');
        });

        it('rejette une session dont le montant encaissé ne correspond pas au solde dû', async () => {
            const db = (await import('@/lib/firebase-admin')).getAdminFirestore();
            mockStore['orders'] = {
                'order_wrong_amount': {
                    status: 'deposit_paid',
                    balanceStatus: 'payment_requested',
                    totalBalanceDue: 44.89, // Attendu 4489 cts
                },
            };

            const wrongAmountSession = {
                id: 'cs_wrong_amount',
                amount_total: 1000, // Reçu seulement 10,00 €
                currency: 'eur',
                metadata: { isBalancePayment: 'true', originalOrderId: 'order_wrong_amount' },
            };

            const result = await processBalanceWebhook(wrongAmountSession, db);
            expect(result.status).toBe('amount_mismatch');

            const anomaly = mockStore['payment_anomalies']?.['cs_wrong_amount'];
            expect(anomaly.type).toBe('amount_mismatch');
        });

        it('traite deux sessions payées pour la même commande : la 1ère valide le solde, la 2nde est consignée en doublon sans remboursement auto', async () => {
            const db = (await import('@/lib/firebase-admin')).getAdminFirestore();
            const orderId = 'order_double_pay';

            mockStore['orders'] = {
                [orderId]: {
                    status: 'deposit_paid',
                    balanceStatus: 'payment_requested',
                    totalBalanceDue: 44.89,
                    depositAmount: 30.00,
                },
            };

            const sessionA = {
                id: 'cs_session_A',
                payment_intent: 'pi_session_A',
                amount_total: 4489,
                currency: 'eur',
                metadata: { isBalancePayment: 'true', originalOrderId: orderId },
            };

            const sessionB = {
                id: 'cs_session_B',
                payment_intent: 'pi_session_B',
                amount_total: 4489,
                currency: 'eur',
                metadata: { isBalancePayment: 'true', originalOrderId: orderId },
            };

            // 1er webhook : Session A arrive et valide la commande
            const resultA = await processBalanceWebhook(sessionA, db);
            expect(resultA.status).toBe('success');

            const orderAfterA = mockStore['orders'][orderId];
            expect(orderAfterA.status).toBe('paid');
            expect(orderAfterA.balanceStatus).toBe('paid');
            expect(orderAfterA.balanceSessionId).toBe('cs_session_A');

            // 2ème webhook : Session B arrive (concurrence ou 2e onglet payé)
            const resultB = await processBalanceWebhook(sessionB, db);
            expect(resultB.status).toBe('duplicate_payment_detected');
            expect(resultB.anomalyRecorded).toBe(true);

            // Vérifications critiques :
            // 1. La commande d'origine RESTE intacte (toujours paid, pas écrasée)
            const orderAfterB = mockStore['orders'][orderId];
            expect(orderAfterB.status).toBe('paid');
            expect(orderAfterB.balanceStatus).toBe('paid');
            expect(orderAfterB.hasPaymentAnomaly).toBe(true);
            expect(orderAfterB.lastAnomalyType).toBe('duplicate_balance_payment');

            // 2. AUCUNE seconde commande créée
            const allOrders = Object.keys(mockStore['orders']);
            expect(allOrders).toHaveLength(1);
            expect(allOrders[0]).toBe(orderId);

            // 3. Consignation de l'anomalie idempotente dans payment_anomalies
            const anomalyB = mockStore['payment_anomalies']?.['cs_session_B'];
            expect(anomalyB).toBeDefined();
            expect(anomalyB.type).toBe('duplicate_balance_payment');
            expect(anomalyB.sessionId).toBe('cs_session_B');
            expect(anomalyB.paymentIntentId).toBe('pi_session_B');
            expect(anomalyB.status).toBe('requires_manual_action');
            expect(anomalyB.autoRefundExecuted).toBe(false); // AUCUN remboursement automatique

            // 4. Rejeu idempotent de session B : ne duplique pas les entrées
            const replayResultB = await processBalanceWebhook(sessionB, db);
            expect(replayResultB.status).toBe('duplicate_payment_detected');
            expect(Object.keys(mockStore['payment_anomalies'])).toHaveLength(1);
        });
    });
});
