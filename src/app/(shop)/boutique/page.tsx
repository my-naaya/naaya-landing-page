import type { Metadata } from 'next';
import ShopContent from './ShopContent';
import ShopJsonLd from '@/components/seo/ShopJsonLd';

// =============================================
// Page principale /boutique/ - Money Page SEO
// Mot-cle principal : "boîte à histoires"
// Conversion : Inscription a la liste d'attente (pre-lancement)
// =============================================

export const metadata: Metadata = {
    title: "Boîte à histoires sans écran pour enfants | naaya",
    description: "Découvrez naaya, la boîte à histoires audio sans écran pour enfants de 3 à 8 ans. Rejoignez la liste d'attente pour suivre le lancement.",
    alternates: {
        canonical: "https://my-naaya.com/boutique/",
    },
    robots: {
        index: true,
        follow: true,
    },
    openGraph: {
        title: "Boîte à histoires sans écran pour enfants | naaya",
        description: "Découvrez naaya, la boîte à histoires audio sans écran pour enfants de 3 à 8 ans. Rejoignez la liste d'attente pour suivre le lancement.",
        url: "https://my-naaya.com/boutique/",
        siteName: "naaya",
        locale: "fr_FR",
        type: "website",
        images: [
            {
                url: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54",
                width: 1200,
                height: 630,
                alt: "Boîte à histoires audio naaya sans écran pour enfant de 3 à 8 ans",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Boîte à histoires sans écran pour enfants | naaya",
        description: "Découvrez naaya, la boîte à histoires audio sans écran pour enfants de 3 à 8 ans. Rejoignez la liste d'attente pour suivre le lancement.",
        images: [
            "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54",
        ],
    },
};

export default function ShopPage() {
    return (
        <>
            <ShopJsonLd />
            <ShopContent />
        </>
    );
}
