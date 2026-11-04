import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import SuccessContent from '@/app/(dashboard)/success/SuccessContent';

let mockSearchParams = new URLSearchParams('session_id=cs_test_success_123456');

vi.mock('next/navigation', () => ({
    useSearchParams: () => mockSearchParams,
}));

const mockClearCart = vi.fn();
vi.mock('@/contexts/CartContext', () => ({
    useCart: () => ({
        clearCart: mockClearCart,
        items: [],
    }),
}));

vi.mock('next/image', () => ({
    default: ({ src, alt, fill, ...props }: any) => <img src={src} alt={alt} {...props} />,
}));

vi.mock('next/link', () => ({
    default: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
}));

describe('Composant SuccessContent — Page /success et sécurisation du statut payé', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        vi.clearAllMocks();
        mockSearchParams = new URLSearchParams('session_id=cs_test_success_123456');
        process.env = { ...originalEnv };
        process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL = 'https://europe-west1-naaya-landing-page-v37b8.cloudfunctions.net';

        // Nettoyage de localStorage dans l'environnement jsdom
        if (typeof window !== 'undefined') {
            localStorage.clear();
        }
    });

    afterEach(() => {
        cleanup();
        process.env = originalEnv;
        vi.restoreAllMocks();
    });

    it('1. Paiement confirmé par l’API : affiche le message de succès, le total certifié et le statut confirmé', async () => {
        // Simulation d'une confirmation explicite par l'API serveur
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({
                success: true,
                session: {
                    sessionId: 'cs_test_success_123456',
                    amountTotal: 6999,
                    currency: 'eur',
                    customerEmail: 'famille.confirmee@naaya.com',
                    paymentStatus: 'paid',
                    status: 'complete',
                },
            }),
        }) as any;

        render(<SuccessContent />);

        // Attente de la fin de l'état de chargement
        await waitFor(() => {
            expect(screen.queryByText(/Vérification de votre paiement en cours/i)).toBeNull();
        });

        // ── Vérifications de confirmation explicite ──
        // 1. Titre et message de confirmation
        expect(screen.getByText(/Merci pour votre confiance, l'aventure commence/i)).toBeDefined();
        expect(screen.getByText(/Votre commande est confirmée/i)).toBeDefined();
        expect(screen.getByText('famille.confirmee@naaya.com')).toBeDefined();

        // 2. Statut Stripe confirmé
        expect(screen.getByText(/Paiement confirmé par Stripe/i)).toBeDefined();

        // 3. Montant total certifié par Stripe
        expect(screen.getByText('69,99 €')).toBeDefined();

        // 4. L'état d'échec / attente ne doit absolument pas être affiché
        expect(screen.queryByText(/Nous ne pouvons pas confirmer votre paiement pour le moment/i)).toBeNull();
        expect(screen.queryByText(/Paiement en attente de confirmation serveur/i)).toBeNull();
    });

    it('2. Réponse lente de l’API : affiche l’état d’attente explicite et aucun statut confirmé', () => {
        // Simulation d'une promesse fetch en attente (réponse lente)
        globalThis.fetch = vi.fn(() => new Promise(() => {})) as any;

        render(<SuccessContent />);

        // Vérification du message de vérification en cours
        expect(screen.getByText(/Vérification de votre paiement en cours/i)).toBeDefined();
        expect(screen.getByText(/Confirmation de votre commande auprès de nos services/i)).toBeDefined();

        // Aucun écran de succès ni d'erreur ne doit être visible pendant l'attente
        expect(screen.queryByText(/Merci pour votre confiance/i)).toBeNull();
        expect(screen.queryByText(/Votre commande est confirmée/i)).toBeNull();
        expect(screen.queryByText(/Paiement confirmé par Stripe/i)).toBeNull();
        expect(screen.queryByText(/Nous ne pouvons pas confirmer votre paiement pour le moment/i)).toBeNull();

        // Le panier local est vidé pour éviter une double soumission de commande
        expect(mockClearCart).toHaveBeenCalledTimes(1);
    });

    it('3. Échec de l’API sans données locales : affiche un message explicite non trompeur et aucun statut confirmé', async () => {
        // Simulation d'une panne serveur (HTTP 500)
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 500,
            json: async () => ({ success: false, error: 'Serveur indisponible' }),
        }) as any;

        render(<SuccessContent />);

        await waitFor(() => {
            expect(screen.queryByText(/Vérification de votre paiement en cours/i)).toBeNull();
        });

        // ── États visibles : Non trompeur et explicite ──
        // 1. Titre explicite indiquant l'indisponibilité de la confirmation
        expect(screen.getByText('Nous ne pouvons pas confirmer votre paiement pour le moment')).toBeDefined();

        // 2. Statut visible : en attente de confirmation serveur
        expect(screen.getByText('Paiement en attente de confirmation serveur')).toBeDefined();

        // 3. Montant inconnu / en attente affiché sous forme de tiret
        expect(screen.getByText('—')).toBeDefined();

        // 4. Prochaines étapes adaptées : bouton de réessai et bouton de retour à l'accueil
        expect(screen.getByRole('button', { name: /Réessayer la vérification/i })).toBeDefined();
        const homeBtn = screen.getByRole('link', { name: /Retourner à l'accueil/i });
        expect(homeBtn).toBeDefined();
        expect(homeBtn.getAttribute('href')).toBe('/');

        // ── INTERDICTIONS FORMELLES LORS D'UN ÉCHEC ──
        // Aucun message de succès ne doit apparaître
        expect(screen.queryByText(/Merci pour votre confiance/i)).toBeNull();
        expect(screen.queryByText(/Votre commande est confirmée/i)).toBeNull();
        expect(screen.queryByText(/Paiement confirmé par Stripe/i)).toBeNull();
        expect(screen.queryByText(/E-mail de confirmation Brevo envoyé/i)).toBeNull();
    });

    it('4. Échec de l’API avec données locales : affiche le récapitulatif local mais ne fait jamais basculer le statut en payé', async () => {
        // Pré-remplissage du panier local avec un article en attente
        localStorage.setItem('naaya_pending_order', JSON.stringify({
            items: [{ id: 'boite-histoire-naaya', name: 'La Boîte à Histoires naaya', price: 69.99, quantity: 1, image: '/box.webp' }],
            totalPrice: 74.89,
            email: 'parent.attente@naaya.com',
        }));

        // L'API échoue avec une exception réseau
        globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error')) as any;

        render(<SuccessContent />);

        await waitFor(() => {
            expect(screen.queryByText(/Vérification de votre paiement en cours/i)).toBeNull();
        });

        // ── Données locales affichées pour rassurer l'utilisateur ──
        // Le récapitulatif affiche les articles et le montant estimé du panier local
        expect(screen.getByText('La Boîte à Histoires naaya')).toBeDefined();
        expect(screen.getByText('74,89 €')).toBeDefined();

        // ── Le statut ne bascule JAMAIS en "payé" ──
        expect(screen.getByText('Nous ne pouvons pas confirmer votre paiement pour le moment')).toBeDefined();
        expect(screen.getByText('Paiement en attente de confirmation serveur')).toBeDefined();

        // Aucun message de confirmation payée
        expect(screen.queryByText(/Merci pour votre confiance/i)).toBeNull();
        expect(screen.queryByText(/Votre commande est confirmée/i)).toBeNull();
        expect(screen.queryByText(/Paiement confirmé par Stripe/i)).toBeNull();
        expect(screen.queryByText(/E-mail de confirmation Brevo envoyé/i)).toBeNull();

        // Le panier local n'est pas détruit tant que le paiement n'est pas confirmé
        expect(localStorage.getItem('naaya_pending_order')).not.toBeNull();
    });

    it('5. Absence complète de session_id dans l’URL : affiche l’état d’erreur direct', async () => {
        // Arrivée directe sur /success sans paramètre d'URL
        mockSearchParams = new URLSearchParams('');

        render(<SuccessContent />);

        // Affichage de l'état d'erreur
        expect(screen.getByText('Commande non trouvée')).toBeDefined();
        expect(screen.getByText(/Aucune session de paiement trouvée/i)).toBeDefined();

        // Bouton de redirection vers l'accueil
        const homeBtn = screen.getByRole('link', { name: /Retour à l'accueil/i });
        expect(homeBtn).toBeDefined();
        expect(homeBtn.getAttribute('href')).toBe('/');
    });
});
