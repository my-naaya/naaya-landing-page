import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Boutique naaya - La boîte à histoires et ses aventures",
    description: "Commandez votre conteuse naaya et découvrez notre collection d'histoires audio immersives. Éveil, calme, et découverte du monde pour les 3-8 ans.",
    alternates: {
        canonical: 'https://my-naaya.com/boutique',
    },
    robots: {
        index: false,
        follow: false,
    },
};

export default function BoutiqueLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <>{children}</>;
}
