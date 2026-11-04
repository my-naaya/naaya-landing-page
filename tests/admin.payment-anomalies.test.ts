import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST as paymentAnomaliesPost } from '@/app/api/admin/payment-anomalies/route';

// Mock pour firebase-admin
let mockAdminUser: { admin: boolean; email: string; uid: string } | null = {
    admin: true,
    email: 'admin@my-naaya.com',
    uid: 'admin_123',
};

const mockStore: Record<string, Record<string, any>> = {};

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
                    if (!mockStore[colName]) mockStore[colName] = {};
                    if (options?.merge && mockStore[colName][docId]) {
                        mockStore[colName][docId] = { ...mockStore[colName][docId], ...data };
                    } else {
                        mockStore[colName][docId] = { ...data };
                    }
                }),
            }),
            get: vi.fn(async () => {
                const colData = mockStore[colName] || {};
                const docs = Object.keys(colData).map((id) => ({
                    id,
                    data: () => ({ ...colData[id] }),
                }));
                return { docs };
            }),
        }),
    })),
}));

describe('Admin — Consultation et Traitement des Incidents payment_anomalies', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockAdminUser = { admin: true, email: 'admin@my-naaya.com', uid: 'admin_123' };
        for (const k in mockStore) delete mockStore[k];
    });

    // ── 1. Contrôles d'accès et autorisation ──
    describe('1. Sécurisation et Contrôle d’accès', () => {
        it('rejette avec HTTP 401 si le jeton Authorization est absent', async () => {
            const req = new Request('http://localhost:3000/api/admin/payment-anomalies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'list' }),
            });

            const res = await paymentAnomaliesPost(req);
            expect(res.status).toBe(401);
            const data = await res.json();
            expect(data.error).toContain('Jeton de connexion manquant');
        });

        it('rejette avec HTTP 403 si l’utilisateur n’a pas les privilèges administrateur', async () => {
            mockAdminUser = { admin: false, email: 'client@example.com', uid: 'user_not_admin' };

            const req = new Request('http://localhost:3000/api/admin/payment-anomalies', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer user_token',
                },
                body: JSON.stringify({ action: 'list' }),
            });

            const res = await paymentAnomaliesPost(req);
            expect(res.status).toBe(403);
            const data = await res.json();
            expect(data.error).toContain('privilèges administrateur requis');
        });
    });

    // ── 2. Consultation et distinction des 4 typologies d'anomalies ──
    describe('2. Consultation des incidents et distinction des typologies', () => {
        it('liste fidèlement les 4 types d’anomalies avec leurs identifiants complets', async () => {
            mockStore['payment_anomalies'] = {
                // 1. Doublon de solde
                'cs_dup_session_1': {
                    type: 'duplicate_balance_payment',
                    orderId: 'order_123',
                    sessionId: 'cs_dup_session_1',
                    paymentIntentId: 'pi_dup_1',
                    amountTotal: 4489,
                    currency: 'eur',
                    customerEmail: 'famille.dup@example.com',
                    status: 'requires_manual_action',
                    detectedAt: '2026-11-04T10:00:00.000Z',
                },
                // 2. Session orpheline
                'cs_orphan_session_2': {
                    type: 'orphaned_balance_session',
                    orderId: 'order_non_existent',
                    sessionId: 'cs_orphan_session_2',
                    paymentIntentId: 'pi_orphan_2',
                    amountTotal: 4489,
                    currency: 'eur',
                    status: 'requires_investigation',
                    detectedAt: '2026-11-04T10:15:00.000Z',
                },
                // 3. Devise invalide
                'cs_curr_session_3': {
                    type: 'invalid_currency',
                    orderId: 'order_456',
                    sessionId: 'cs_curr_session_3',
                    expectedCurrency: 'eur',
                    receivedCurrency: 'usd',
                    amountTotal: 4489,
                    status: 'requires_investigation',
                    detectedAt: '2026-11-04T10:30:00.000Z',
                },
                // 4. Montant discordant
                'cs_mismatch_session_4': {
                    type: 'amount_mismatch',
                    orderId: 'order_789',
                    sessionId: 'cs_mismatch_session_4',
                    paymentIntentId: 'pi_mismatch_4',
                    expectedAmountCents: 4489,
                    receivedAmountCents: 1000,
                    status: 'requires_investigation',
                    detectedAt: '2026-11-04T10:45:00.000Z',
                },
            };

            const req = new Request('http://localhost:3000/api/admin/payment-anomalies', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer admin_token',
                },
                body: JSON.stringify({ action: 'list' }),
            });

            const res = await paymentAnomaliesPost(req);
            expect(res.status).toBe(200);
            const data = await res.json();

            expect(data.success).toBe(true);
            expect(data.anomalies).toHaveLength(4);

            const types = data.anomalies.map((a: any) => a.type);
            expect(types).toContain('duplicate_balance_payment');
            expect(types).toContain('orphaned_balance_session');
            expect(types).toContain('invalid_currency');
            expect(types).toContain('amount_mismatch');

            // Vérification des identifiants sur le doublon
            const duplicate = data.anomalies.find((a: any) => a.type === 'duplicate_balance_payment');
            expect(duplicate.orderId).toBe('order_123');
            expect(duplicate.sessionId).toBe('cs_dup_session_1');
            expect(duplicate.paymentIntentId).toBe('pi_dup_1');
            expect(duplicate.amountTotal).toBe(4489);
            expect(duplicate.status).toBe('requires_manual_action');
        });
    });

    // ── 3. Prise en charge et résolution avec note d'audit ──
    describe('3. Mise à jour du statut de traitement et traçabilité de l’audit', () => {
        beforeEach(() => {
            mockStore['payment_anomalies'] = {
                'cs_incident_to_handle': {
                    type: 'duplicate_balance_payment',
                    orderId: 'order_audit_test',
                    sessionId: 'cs_incident_to_handle',
                    paymentIntentId: 'pi_incident_123',
                    amountTotal: 4489,
                    status: 'requires_manual_action',
                    detectedAt: '2026-11-04T09:00:00.000Z',
                    auditTrail: [],
                },
            };
        });

        it('permet à l’admin de marquer un incident comme in_progress avec une note d’audit', async () => {
            const req = new Request('http://localhost:3000/api/admin/payment-anomalies', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer admin_token',
                },
                body: JSON.stringify({
                    action: 'update_status',
                    anomalyId: 'cs_incident_to_handle',
                    status: 'in_progress',
                    auditNote: 'Contact client en cours pour vérification du compte bancaire.',
                }),
            });

            const res = await paymentAnomaliesPost(req);
            expect(res.status).toBe(200);
            const data = await res.json();

            expect(data.success).toBe(true);
            expect(data.status).toBe('in_progress');
            expect(data.auditNote).toBe('Contact client en cours pour vérification du compte bancaire.');

            // Vérification de la persistance Firestore
            const stored = mockStore['payment_anomalies']['cs_incident_to_handle'];
            expect(stored.status).toBe('in_progress');
            expect(stored.lastAuditNote).toBe('Contact client en cours pour vérification du compte bancaire.');
            expect(stored.lastHandledBy).toBe('admin@my-naaya.com');
            expect(stored.auditTrail).toHaveLength(1);
            expect(stored.auditTrail[0].status).toBe('in_progress');
            expect(stored.auditTrail[0].updatedBy).toBe('admin@my-naaya.com');
        });

        it('permet de résoudre l’incident avec une seconde note en conservant l’historique', async () => {
            // 1ère étape : in_progress
            const req1 = new Request('http://localhost:3000/api/admin/payment-anomalies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin_token' },
                body: JSON.stringify({
                    action: 'update_status',
                    anomalyId: 'cs_incident_to_handle',
                    status: 'in_progress',
                    auditNote: 'En cours d\'examen',
                }),
            });
            await paymentAnomaliesPost(req1);

            // 2ème étape : resolved
            const req2 = new Request('http://localhost:3000/api/admin/payment-anomalies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin_token' },
                body: JSON.stringify({
                    action: 'update_status',
                    anomalyId: 'cs_incident_to_handle',
                    status: 'resolved',
                    auditNote: 'Remboursement opéré manuellement depuis le dashboard Stripe. Dossier clos.',
                }),
            });

            const res2 = await paymentAnomaliesPost(req2);
            expect(res2.status).toBe(200);

            const stored = mockStore['payment_anomalies']['cs_incident_to_handle'];
            expect(stored.status).toBe('resolved');
            expect(stored.auditTrail).toHaveLength(2);
            expect(stored.auditTrail[0].status).toBe('in_progress');
            expect(stored.auditTrail[1].status).toBe('resolved');
            expect(stored.auditTrail[1].auditNote).toContain('Remboursement opéré manuellement');
        });

        it('rejette la mise à jour avec HTTP 400 si un statut non autorisé est envoyé', async () => {
            const req = new Request('http://localhost:3000/api/admin/payment-anomalies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin_token' },
                body: JSON.stringify({
                    action: 'update_status',
                    anomalyId: 'cs_incident_to_handle',
                    status: 'auto_refunded', // Statut interdit
                    auditNote: 'Tentative illégale',
                }),
            });

            const res = await paymentAnomaliesPost(req);
            expect(res.status).toBe(400);
            const data = await res.json();
            expect(data.error).toContain('Statut invalide');
        });

        it('rejette avec HTTP 404 si l’identifiant d’incident est introuvable', async () => {
            const req = new Request('http://localhost:3000/api/admin/payment-anomalies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer admin_token' },
                body: JSON.stringify({
                    action: 'update_status',
                    anomalyId: 'cs_inexistant',
                    status: 'resolved',
                }),
            });

            const res = await paymentAnomaliesPost(req);
            expect(res.status).toBe(404);
            const data = await res.json();
            expect(data.error).toContain('introuvable');
        });
    });
});
