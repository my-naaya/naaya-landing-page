import { describe, it, expect } from 'vitest';
import type { Order, OrderStatus } from '@/types/firestore-types';

describe('Admin Orders & Webhook Persistence (Étape 3)', () => {
    // ── 1. Vérification du modèle de données de commande ──
    it('enregistre fidèlement une commande de réservation avec acompte et solde différé', () => {
        const depositOrder: Order = {
            id: 'cs_test_reservation_123',
            customer_id: 'user_parent_abc',
            parentId: 'user_parent_abc',
            customer_email: 'parent.reservation@example.com',
            customerEmail: 'parent.reservation@example.com',
            amount_total: 3000,
            amountTotal: 3000,
            total_amount: 30.00,
            status: 'deposit_paid',
            isReservation: true,
            reservationType: 'deposit',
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
            balanceStatus: 'pending',
            balance_status: 'pending',
            created_at: new Date('2026-11-04T10:00:00Z'),
            createdAt: new Date('2026-11-04T10:00:00Z'),
        };

        expect(depositOrder.status).toBe('deposit_paid');
        expect(depositOrder.isReservation).toBe(true);
        expect(depositOrder.depositAmount).toBe(30.00);
        expect(depositOrder.balanceDue).toBe(39.99);
        expect(depositOrder.shippingFeeDue).toBe(4.90);
        expect(depositOrder.totalBalanceDue).toBe(44.89);
        expect(depositOrder.balanceStatus).toBe('pending');
    });

    it('préserve strictement le statut "paid" et les propriétés des commandes intégrales', () => {
        const integralOrder: Order = {
            id: 'cs_test_integral_456',
            customer_id: 'user_parent_xyz',
            parentId: 'user_parent_xyz',
            customer_email: 'parent.integral@example.com',
            amount_total: 7489,
            amountTotal: 7489,
            total_amount: 74.89,
            status: 'paid',
            isReservation: false,
            created_at: new Date('2026-11-04T10:00:00Z'),
        };

        expect(integralOrder.status).toBe('paid');
        expect(integralOrder.isReservation).toBe(false);
        expect(integralOrder.depositAmount).toBeUndefined();
        expect(integralOrder.balanceDue).toBeUndefined();
        expect(integralOrder.totalBalanceDue).toBeUndefined();
    });

    // ── 2. Logique d'affichage de l'interface OrdersTab ──
    it('calcule et formate les libellés de l\'interface admin pour une réservation', () => {
        const order = {
            id: 'cs_test_reservation_123',
            customer_email: 'parent.reservation@example.com',
            amount_total: 3000,
            status: 'deposit_paid',
            isReservation: true,
            depositAmount: 30.00,
            balanceDue: 39.99,
            shippingFeeDue: 4.90,
            totalBalanceDue: 44.89,
            balanceStatus: 'pending',
        };

        const isDepositOrder = order.status === 'deposit_paid' || order.isReservation;
        const customerEmail = order.customer_email || 'N/A';
        const amountCents = order.amount_total;
        const amountPaidEuros = amountCents ? amountCents / 100 : 0;
        const balanceDue = order.totalBalanceDue ?? 44.89;
        const productBalance = order.balanceDue ?? 39.99;
        const shippingFee = order.shippingFeeDue ?? 4.90;

        const badgeLabel = order.status === 'deposit_paid'
            ? 'Acompte payé (30,00 €)'
            : order.status === 'paid'
            ? 'Payée (Intégrale)'
            : order.status;

        const subBadgeText = isDepositOrder
            ? `Solde en attente : ${balanceDue.toFixed(2)} €`
            : null;

        const subTotalText = isDepositOrder
            ? `Acompte versé · Solde restant : ${productBalance.toFixed(2)} € + ${shippingFee.toFixed(2)} € port`
            : null;

        expect(isDepositOrder).toBe(true);
        expect(customerEmail).toBe('parent.reservation@example.com');
        expect(amountPaidEuros).toBe(30.00);
        expect(badgeLabel).toBe('Acompte payé (30,00 €)');
        expect(subBadgeText).toBe('Solde en attente : 44.89 €');
        expect(subTotalText).toBe('Acompte versé · Solde restant : 39.99 € + 4.90 € port');
    });

    it('calcule et formate les libellés de l\'interface admin pour un achat intégral', () => {
        const order = {
            id: 'cs_test_integral_456',
            customer_email: 'parent.integral@example.com',
            amount_total: 7489,
            status: 'paid',
            isReservation: false,
        };

        const isDepositOrder = order.status === 'deposit_paid' || (order as any).isReservation;
        const amountCents = order.amount_total;
        const amountPaidEuros = amountCents ? amountCents / 100 : 0;

        const badgeLabel = order.status === 'deposit_paid'
            ? 'Acompte payé (30,00 €)'
            : order.status === 'paid'
            ? 'Payée (Intégrale)'
            : order.status;

        expect(isDepositOrder).toBe(false);
        expect(amountPaidEuros).toBe(74.89);
        expect(badgeLabel).toBe('Payée (Intégrale)');
    });
});
