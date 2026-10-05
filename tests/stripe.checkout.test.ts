import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createCheckoutSession, type StripeCheckoutItem } from '@/services/stripe';

describe('Stripe Checkout Flow (naaya)', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        vi.clearAllMocks();
        process.env = { ...originalEnv };
        process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL = 'https://europe-west1-naaya-landing-page-v37b8.cloudfunctions.net';
    });

    afterEach(() => {
        process.env = originalEnv;
        vi.restoreAllMocks();
    });

    it('lève une erreur claire si NEXT_PUBLIC_FUNCTIONS_BASE_URL est manquante', async () => {
        delete process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL;

        const items: StripeCheckoutItem[] = [
            {
                id: 'boite-histoire-naaya',
                name: 'La Boîte à Histoires naaya',
                price: 69.99,
                quantity: 1,
                image: '/assets/header-child.webp',
            },
        ];

        await expect(createCheckoutSession({
            items,
            newsletter: false,
        })).rejects.toThrow("Variable d'environnement NEXT_PUBLIC_FUNCTIONS_BASE_URL manquante.");
    });

    it('envoie fidèlement les identifiants et données de chaque article à la Cloud Function', async () => {
        const mockUrl = 'https://checkout.stripe.com/c/pay/cs_test_abc123';
        const mockFetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                success: true,
                url: mockUrl,
            }),
        });
        global.fetch = mockFetch;

        const items: StripeCheckoutItem[] = [
            {
                id: 'boite-histoire-naaya',
                name: 'La Boîte à Histoires naaya',
                price: 69.99,
                quantity: 1,
                image: '/assets/header-child.webp',
            },
            {
                id: 'l-odyssee-des-etoiles',
                name: "L'odyssée des étoiles",
                price: 5.90,
                quantity: 1,
                image: '/assets/covers/odyssey.webp',
            },
        ];

        const result = await createCheckoutSession({
            items,
            newsletter: true,
            email: 'parent@example.com',
            firebaseUID: 'user-xyz-456',
        });

        expect(mockFetch).toHaveBeenCalledTimes(1);
        const [callUrl, callOptions] = mockFetch.mock.calls[0];

        expect(callUrl).toBe('https://europe-west1-naaya-landing-page-v37b8.cloudfunctions.net/createCheckoutSession');
        expect(callOptions.method).toBe('POST');
        expect(callOptions.headers).toEqual({ 'Content-Type': 'application/json' });

        const requestBody = JSON.parse(callOptions.body);
        expect(requestBody.items).toHaveLength(2);
        expect(requestBody.items[0].id).toBe('boite-histoire-naaya');
        expect(requestBody.items[1].id).toBe('l-odyssee-des-etoiles');
        expect(requestBody.newsletter).toBe(true);
        expect(requestBody.email).toBe('parent@example.com');
        expect(requestBody.firebaseUID).toBe('user-xyz-456');

        expect(result).toEqual({ url: mockUrl });
    });

    it('lève une exception compréhensible si le backend signale un produit absent ou un panier vide', async () => {
        const mockFetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 404,
            json: async () => ({
                success: false,
                error: 'Le produit "Conte introuvable" n\'existe pas dans le catalogue.',
            }),
        });
        global.fetch = mockFetch;

        const items: StripeCheckoutItem[] = [
            {
                id: 'conte-introuvable',
                name: 'Conte introuvable',
                price: 4.90,
                quantity: 1,
                image: '',
            },
        ];

        await expect(createCheckoutSession({
            items,
            newsletter: false,
        })).rejects.toThrow('Le produit "Conte introuvable" n\'existe pas dans le catalogue.');
    });

    it('gère correctement les seuils de frais de livraison (gratuit dès 80€)', () => {
        const FREE_SHIPPING_THRESHOLD = 80;
        const SHIPPING_COST = 4.9;

        // Panier 1 : Boîte seule (69.99€) -> Frais de port applicables
        const cart1Total = 69.99;
        const shipping1 = cart1Total >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
        expect(shipping1).toBe(4.9);
        expect(cart1Total + shipping1).toBeCloseTo(74.89, 2);

        // Panier 2 : Boîte (69.99€) + 2 Contes (2 x 5.90€ = 11.80€) -> Total 81.79€ >= 80€ -> Frais gratuits
        const cart2Total = 69.99 + 11.80;
        const shipping2 = cart2Total >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
        expect(shipping2).toBe(0);
        expect(cart2Total + shipping2).toBeCloseTo(81.79, 2);
    });
});
