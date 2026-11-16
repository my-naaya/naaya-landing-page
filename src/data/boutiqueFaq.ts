// =============================================
// Donnees de la FAQ Boutique - Partagees entre Server et Client Components
// =============================================

export interface FaqItem {
    question: string;
    answer: string;
}

export const BOUTIQUE_FAQ_ITEMS: FaqItem[] = [
    {
        question: "À partir de quel âge la boîte à histoires naaya est-elle adaptée ?",
        answer: "naaya s'adresse aux enfants de 3 à 8 ans. Elle propose des récits courts et apaisants pour les tout-petits (3 à 5 ans), ainsi que des aventures captivantes et des contes du monde plus riches pour les plus grands (6 à 8 ans).",
    },
    {
        question: "Pourquoi choisir une boîte à histoires sans écran pour son enfant ?",
        answer: "Sans écran ni lumière bleue, la boîte à histoires préserve les yeux des enfants et stimule leur imaginaire actif. Elle aide à instaurer un rituel du coucher calme, loin de la sur-stimulation causée par les vidéos.",
    },
    {
        question: "Comment fonctionne cette conteuse en tant que jouet sans onde ?",
        answer: "Pendant l'écoute, les histoires sont lues directement depuis la mémoire interne de la boîte. Elle n'émet aucune onde continue près de votre enfant dans sa chambre ou au lit.",
    },
    {
        question: "Quels sont les engagements écologiques de naaya ?",
        answer: "naaya est fabriquée à partir de matériaux biosourcés et conçue sans bois, pour respecter les ressources forestières et offrir un objet robuste, réparable et pensé pour durer.",
    },
    {
        question: "Comment être prévenu lors du lancement officiel ?",
        answer: "naaya est actuellement en phase de pré-lancement. En vous inscrivant à notre liste d'attente sur cette page, vous recevrez en priorité toutes les informations pour participer à la campagne de lancement.",
    },
];
