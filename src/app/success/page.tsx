import SuccessContent from './SuccessContent';
import type { Metadata } from 'next';

// ── Metadata SEO (noindex : page post-achat privée) ──
export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: 'Commande confirmée — naaya',
    description:
        'Merci pour votre commande naaya. Votre boîte à histoires est en cours de préparation.',
};

// ── Page wrapper (Server Component) ──
export default function SuccessPage() {
    return <SuccessContent />;
}
