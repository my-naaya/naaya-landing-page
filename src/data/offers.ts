export interface PricingOffer {
    id: string;
    tier: 'basic' | 'naayaPlus' | 'premium';
    name: string;
    price: {
        oneShot?: number;
        monthly?: number;
        yearly?: number;
    };
    description: string;
    features: string[];
    highlighted?: boolean;
    badge?: string;
}

export const offers: PricingOffer[] = [
    {
        id: 'basic',
        tier: 'basic',
        name: 'Formule Libre',
        description: "L'essentiel pour démarrer l'aventure audio sans engagement.",
        price: {
            oneShot: 69.99
        },
        features: [
            "10 histoires pré-chargées",
            "Boîte à histoire incluse (valeur 69,99€)",
            "Enregistrement de voix familiales",
            "Garantie 2 ans incluse",
            "Paiement 3x ou 4x possible"
        ],
        highlighted: false
    },
    {
        id: 'naayaPlus',
        tier: 'naayaPlus',
        name: 'naaya+',
        description: "L'expérience enrichie pour les petits passionnés d'histoires.",
        price: {
            monthly: 10.99,
            yearly: 119.90
        },
        features: [
            "Boîte à histoire à acheter séparément",
            "1 histoire offerte / mois",
            "Catalogue à prix préférentiel (-20%)",
            "Enregistrement illimité (Famille)",
            "Histoires personnalisées par IA",
            "Assurance casse & vol incluse"
        ],
        highlighted: true,
        badge: "Le plus populaire"
    },
    {
        id: 'premium',
        tier: 'premium',
        name: 'Premium',
        description: "La solution tout-inclus pour une tranquillité d'esprit totale.",
        price: {
            monthly: 16.99,
            yearly: 169.00
        },
        features: [
            "Boîte à histoire INCLUSE (offerte)",
            "2 histoires offertes / mois",
            "Catalogue à tarif réduit (-30%)",
            "Enregistrement illimité & IA",
            "Assurance casse & vol incluse",
            "Livraison & retour prioritaire"
        ],
        highlighted: false
    }
];
