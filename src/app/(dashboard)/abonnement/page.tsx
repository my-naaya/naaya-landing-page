import AbonnementContent from './AbonnementContent';
import type { Metadata } from 'next';

// ── Metadata SEO ──
export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: 'Abonnements naaya - Choisissez votre formule',
    description:
        'Découvrez nos formules d\'abonnement naaya : accès illimité au catalogue, histoires personnalisées et bien plus. Sans engagement.',
};

// ── Page wrapper (Server Component léger) ──
export default function AbonnementPage() {
    return <AbonnementContent />;
}
