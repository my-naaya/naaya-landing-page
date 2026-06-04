import type { Metadata } from 'next';
import ShopContent from './ShopContent';

export const metadata: Metadata = {
    title: 'La Boutique Naaya | Conteuse et Histoires Audio sans écran',
    description: 'Découvrez la boîte à histoires naaya et notre collection de récits audio du monde. Pour un éveil ludique, éducatif et sans écrans.',
    robots: {
        index: false,
        follow: false,
    },
    alternates: {
        canonical: "/boutique",
    },
    openGraph: {
        title: 'Boutique naaya - Récits du monde et éveil sans écran',
        description: 'Offrez à vos enfants la magie des histoires sans les ondes. Explorez notre catalogue audio.',
        images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuD3tObZkgNPv3SqsIBOfIljELqeQRcf5574Og6ZCRoMXf0Jgm1F0lyMbrLsK9I_N3j-XICAd1FdIm3zjAL4ySiWgKOP5iYwXiEfwWj4H6pEHVrV7_JoeMAJkIZaZ49UUcoxWv6f3m0M3VbyLJXQrH_U8Yue0Rl6zTPqGhjBa39-NxC8sDQO7P94rQORRnjT3GfINcEq1bo7togcdq7tMF1WhUdnB90KTXql45YTS8fYqBmddenajUZpCYZ5JhmlHIn-CTGO_IpTeE7n'],
    },
};

export default function ShopPage() {
    return <ShopContent />;
}
