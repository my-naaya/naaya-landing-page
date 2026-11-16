import React from 'react';
import { BOUTIQUE_FAQ_ITEMS } from '@/data/boutiqueFaq';

// =============================================
// Composant ShopJsonLd
// Donnees structurees JSON-LD conformes Schema.org pour la page /boutique/ :
// - ItemList : catalogue des produits reels du site (boite a histoires + contes audio)
// - FAQPage : questions frequentes sans fausse donnee
// Strictement aucune donnee aggregateRating, review ou Offer inventee
// =============================================

export default function ShopJsonLd() {
    const itemListJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Catalogue de la boîte à histoires et contes audio naaya',
        description: 'Boîte à histoires audio sans écran et collection de contes du monde pour enfants de 3 à 8 ans.',
        itemListElement: [
            {
                '@type': 'ListItem',
                position: 1,
                name: 'La boîte à histoires naaya',
                url: 'https://my-naaya.com/produits/boite-histoire-naaya/',
            },
            {
                '@type': 'ListItem',
                position: 2,
                name: "L'odyssée des étoiles",
                url: 'https://my-naaya.com/audio/l-odyssee-des-etoiles/',
            },
            {
                '@type': 'ListItem',
                position: 3,
                name: 'La maison aux 100 portes',
                url: 'https://my-naaya.com/audio/la-maison-aux-100-portes/',
            },
            {
                '@type': 'ListItem',
                position: 4,
                name: 'Le secret du pharaon',
                url: 'https://my-naaya.com/audio/le-secret-du-pharaon/',
            },
            {
                '@type': 'ListItem',
                position: 5,
                name: 'Le mystère de la forêt enchantée',
                url: 'https://my-naaya.com/audio/mystere-foret-enchantee/',
            },
        ],
    };

    const faqJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: BOUTIQUE_FAQ_ITEMS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
            },
        })),
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
            />
        </>
    );
}
