import type { Metadata } from 'next';
import ShopContent from './ShopContent';

export const metadata: Metadata = {
    title: 'La boutique naaya | Conteuse et histoires audio sans écran',
    description: 'Découvrez la boîte à histoires naaya et notre collection de récits audio du monde. Pour un éveil ludique, éducatif et sans écrans.',
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: "https://my-naaya.com/boutique/",
    },
    openGraph: {
        title: 'Boutique naaya - Récits du monde et éveil sans écran',
        description: 'Offrez à vos enfants la magie des histoires sans les ondes. Explorez notre catalogue audio.',
        images: ['https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54'],
    },
};

export default function ShopPage() {
    return <ShopContent />;
}
