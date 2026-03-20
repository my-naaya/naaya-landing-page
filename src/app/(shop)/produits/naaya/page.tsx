import ProductJsonLd from '@/components/seo/ProductJsonLd';
import ProductContent from './ProductContent';
import type { Metadata } from 'next';

// ── Metadata SEO (reste côté serveur, statique) ──
export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: 'Boîte à histoires naaya - Boutique',
    description: 'Conteuse audio sans écran et éco-conçue pour enfants de 3 à 10 ans. Fabriquée en France.',
};

// ── Page wrapper (Server Component léger) ──
// Le JSON-LD reste ici pour le SEO, puis on délègue
// tout le rendu dynamique au Client Component.
export default function ShopPage() {
    return (
        <>
            {/* Données structurées SEO (figées pour les robots) */}
            <ProductJsonLd
                name="Boîte à histoires naaya"
                description="Conteuse audio sans écran et éco-conçue pour enfants de 3 à 10 ans. Histoires calmes, éveil musical et découverte du monde."
                image="https://my-naaya.com/assets/header-child.webp"
                price="69.99"
                currency="EUR"
                brand="naaya"
                sku="naaya-01"
                offerUrl="https://my-naaya.com/produits/naaya"
                availability="InStock"
            />

            {/* Contenu dynamique (données Firestore) */}
            <ProductContent />
        </>
    );
}
