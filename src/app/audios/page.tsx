// =============================================
// Page audio — Route /audios/
// =============================================
// Server Component léger qui :
// 1. Définit les métadonnées SEO de base
// 2. Délègue tout le rendu au Client Component AudioContent
// =============================================
// L'ID du produit est passé via le query parameter ?id=xxx
// Exemple : /audios/?id=mystere-foret-enchantee
// =============================================

import AudioContent from './AudioContent';
import type { Metadata } from 'next';

// ── Metadata SEO (côté serveur, statique) ──
// noindex car le contenu dynamique est chargé côté client
export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: 'Histoire audio - naaya',
    description:
        'Découvrez nos histoires audio pour enfants. Conçues pour éveiller l\'imaginaire, sans écran.',
};

// ── Page wrapper (Server Component léger) ──
export default function AudioPage() {
    return <AudioContent />;
}
