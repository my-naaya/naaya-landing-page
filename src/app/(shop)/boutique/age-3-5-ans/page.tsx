import type { Metadata } from 'next';
import ShopContent from '../ShopContent';
import ShopJsonLd from '@/components/seo/ShopJsonLd';

// =============================================
// Sous-page de catégorie : /boutique/age-3-5-ans/
// Indexée pour le SEO sur la tranche d'âge 3-5 ans
// =============================================

export const metadata: Metadata = {
    title: "Boîte à histoires 3-5 ans | naaya",
    description: "Découvrez la boîte à histoires audio naaya pour les tout-petits de 3 à 5 ans. Rejoignez la liste d'attente.",
    alternates: {
        canonical: "https://my-naaya.com/boutique/age-3-5-ans/",
    },
    robots: {
        index: true,
        follow: true,
    },
};

export default function ShopAge35Page() {
    return (
        <>
            <ShopJsonLd />
            <ShopContent 
                h1Title="La boîte à histoires audio pour les tout-petits de 3 à 5 ans"
                breadcrumbLabel="3-5 ans"
            />
        </>
    );
}
