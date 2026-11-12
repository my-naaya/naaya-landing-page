import CheckoutContent from './CheckoutContent';
import type { Metadata } from 'next';

// ── Metadata SEO (noindex : page de paiement privée) ──
export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: 'Paiement - naaya',
    description:
        'Finalisez votre commande naaya en toute sécurité.',
};

// ── Page wrapper (Server Component) ──
export default function CheckoutPage() {
    return <CheckoutContent />;
}
