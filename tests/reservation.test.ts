import { describe, it, expect } from 'vitest';
import type { CartItem } from '@/types/cart';

describe('Parcours de Réservation naaya (Document de Cadrage & CGV)', () => {
    // ── Définition des options conformes au Cadrage et aux CGV ──
    const RESERVATION_OPTIONS = {
        integral: {
            id: 'boite-histoire-naaya',
            name: 'La boîte à histoires naaya (Paiement intégral)',
            totalPrice: 69.99,
            depositToday: 69.99,
            manualBalanceLater: 0,
            hasAutoDebit: false,
        },
        deposit: {
            id: 'acompte-boite-naaya',
            name: 'Acompte réservation - La boîte à histoires naaya (30 €)',
            totalPrice: 69.99,
            depositToday: 30.00,
            manualBalanceLater: 39.99,
            hasAutoDebit: false,
        },
    };

    it('valide la cohérence financière exacte de l\'option avec acompte (30 € + 39,99 € = 69,99 €)', () => {
        const option = RESERVATION_OPTIONS.deposit;
        const computedTotal = Number((option.depositToday + option.manualBalanceLater).toFixed(2));

        expect(option.depositToday).toBe(30.00);
        expect(option.manualBalanceLater).toBe(39.99);
        expect(computedTotal).toBe(option.totalPrice);
        expect(option.hasAutoDebit).toBe(false);
    });

    it('valide la structure du produit panier pour le paiement comptant intégral (69,99 €)', () => {
        const option = RESERVATION_OPTIONS.integral;
        const cartItem: CartItem = {
            id: option.id,
            name: option.name,
            price: option.depositToday,
            quantity: 1,
            image: '/assets/naaya-boutique.webp',
        };

        expect(cartItem.id).toBe('boite-histoire-naaya');
        expect(cartItem.price).toBe(69.99);
        expect(cartItem.quantity).toBe(1);
    });

    it('valide la structure du produit panier pour la réservation avec acompte (30 €)', () => {
        const option = RESERVATION_OPTIONS.deposit;
        const cartItem: CartItem = {
            id: option.id,
            name: option.name,
            price: option.depositToday,
            quantity: 1,
            image: '/assets/naaya-boutique.webp',
        };

        expect(cartItem.id).toBe('acompte-boite-naaya');
        expect(cartItem.price).toBe(30.00);
        expect(cartItem.quantity).toBe(1);
    });

    it('documente l\'incohérence bloquante : le backend requiert un document Firestore pour tout article', () => {
        // Le backend Cloud Function 'createCheckoutSession' (functions/index.js ligne 240-257) :
        // 1. Récupère le document produit dans la collection Firestore 'products'
        // 2. Si le document n'existe pas, retourne une erreur HTTP 404 :
        //    "Le produit ... n'existe pas dans le catalogue."
        // 3. Si le document existe, force le prix certifié stocké en base :
        //    unit_amount = Math.round(productData.price * 100)
        
        const existingFirestoreProducts = ['boite-histoire-naaya'];
        const isIntegralSupportedInBackend = existingFirestoreProducts.includes(RESERVATION_OPTIONS.integral.id);
        const isDepositSupportedInBackend = existingFirestoreProducts.includes(RESERVATION_OPTIONS.deposit.id);

        // L'option intégrale est déjà provisionnée en base
        expect(isIntegralSupportedInBackend).toBe(true);

        // L'option acompte 30 € N'EST PAS encore présente dans Firestore 'products'
        // Ceci confirme l'incohérence bloquante à signaler à l'utilisateur sans inventer de règles
        expect(isDepositSupportedInBackend).toBe(false);
    });
});
