import type { Metadata } from 'next';
import ShopContent from '../ShopContent';
import ShopJsonLd from '@/components/seo/ShopJsonLd';

// =============================================
// Sous-page de filtre : /boutique/age-6-8-ans/
// Non indexee pour eviter le contenu duplique (canonical vers /boutique/)
// =============================================

export const metadata: Metadata = {
    title: "Boîte à histoires 6-8 ans | naaya",
    description: "Découvrez la boîte à histoires audio naaya pour les enfants de 6 à 8 ans. Rejoignez la liste d'attente.",
    alternates: {
        canonical: "https://my-naaya.com/boutique/",
    },
    robots: {
        index: false,
        follow: true,
    },
};

export default function ShopAge68Page() {
    return (
        <>
            <ShopJsonLd />
            <ShopContent 
                h1Title="La boîte à histoires audio pour les grands de 6 à 8 ans"
            />
        </>
    );
}
