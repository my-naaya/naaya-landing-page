export interface Product {
    id: string;
    slug: string;
    name: string;
    price: number;
    description: string;
    details: string;
    features: string[];
    images: string[];
    isNew?: boolean;
}

export const products: Product[] = [
    {
        id: '1',
        slug: 'boite-a-histoires-naaya-edition-decouverte',
        name: 'Boîte à Histoires naaya - Édition Découverte',
        price: 79.00,
        description: "La conteuse audio sans écran qui éveille l'imaginaire tout en célébrant la diversité culturelle.",
        details: "Découvrez naaya, la conteuse qui permet à vos enfants d'explorer le monde par les oreilles. Sans ondes ni écran, elle offre une expérience d'écoute pure et immersive.",
        features: [
            "Sans écran et sans ondes (mode avion intégré)",
            "Plus de 20 histoires incluses",
            "Contenu évolutif via l'application (optionnel)",
            "Batterie longue durée (8h d'autonomie)",
            "Fabriquée avec des matériaux durables"
        ],
        images: [
            "/assets/plastium-C8cK7-m7.webp", // Using generic asset for now as placeholder
            "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&q=80&w=800"
        ],
        isNew: true
    },
    {
        id: '2',
        slug: 'carte-conte-afrique',
        name: 'Carte Conte : L\'Afrique Enchantée',
        price: 14.90,
        description: "Une aventure sonore à travers les légendes et mythes du continent africain.",
        details: "Insérez cette carte pour débloquer 10 nouvelles histoires exclusives racontées par des conteurs originaires de différents pays d'Afrique.",
        features: [
            "10 histoires inédites",
            "Musiques et ambiances sonores authentiques",
            "Découverte des instruments traditionnels",
            "Compatible avec toutes les boîtes naaya"
        ],
        images: [
            "https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&q=80&w=800"
        ]
    },
    {
        id: '3',
        slug: 'housse-protection-voyage',
        name: 'Housse de Protection Voyage',
        price: 19.90,
        description: "Emmenez naaya partout avec vous grâce à cette housse de protection renforcée.",
        details: "Conçue en feutre recyclé, cette housse protège votre conteuse des chocs et des rayures lors de vos déplacements.",
        features: [
            "Matériaux 100% recyclés",
            "Poche pour ranger 3 cartes histoires",
            "Fermeture magnétique sécurisée",
            "Lavable à la main"
        ],
        images: [
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800"
        ]
    }
];
