import React from 'react';

interface ProductJsonLdProps {
    name: string;
    description: string;
    image: string;
    price: string;
    currency: string;
    brand: string;
    availability: 'InStock' | 'PreOrder' | 'OutOfStock';
}

const ProductJsonLd: React.FC<ProductJsonLdProps> = ({
    name,
    description,
    image,
    price,
    currency,
    brand,
    availability,
}) => {
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name,
        description,
        image,
        brand: {
            '@type': 'Brand',
            name: brand,
        },
        offers: {
            '@type': 'Offer',
            price,
            priceCurrency: currency,
            availability: `https://schema.org/${availability}`,
            url: 'https://my-naaya.com',
        },
        audience: {
            '@type': 'PeopleAudience',
            suggestedMinAge: '3',
            suggestedMaxAge: '8',
        }
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
    );
};

export default ProductJsonLd;
