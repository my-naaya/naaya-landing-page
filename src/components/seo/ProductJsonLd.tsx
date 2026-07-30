import React from 'react';

interface ProductJsonLdProps {
    name: string;
    description: string;
    image: string;
    price: string;
    currency: string;
    brand: string;
    sku: string;
    offerUrl: string;
    availability: 'InStock' | 'PreOrder' | 'OutOfStock';
    validFrom?: string;
    priceValidUntil?: string;
}

const ProductJsonLd: React.FC<ProductJsonLdProps> = ({
    name,
    description,
    image,
    price,
    currency,
    brand,
    sku,
    offerUrl,
    availability,
    validFrom = '2024-01-01',
    priceValidUntil = '2026-12-31',
}) => {
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name,
        description,
        image,
        sku,
        brand: {
            '@type': 'Brand',
            name: brand,
        },
        offers: {
            '@type': 'Offer',
            price,
            priceCurrency: currency,
            availability: `https://schema.org/${availability}`,
            url: offerUrl,
            validFrom,
            priceValidUntil,
            shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                    '@type': 'MonetaryAmount',
                    value: '0.00',
                    currency,
                },
                shippingDestination: {
                    '@type': 'DefinedRegion',
                    addressCountry: 'FR',
                },
                deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 1,
                        unitCode: 'DAY',
                    },
                    transitTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 2,
                        maxValue: 4,
                        unitCode: 'DAY',
                    },
                },
            },
            hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'FR',
                returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnPeriod',
                merchantReturnDays: 14,
                returnMethod: 'https://schema.org/ReturnByMail',
                returnFees: 'https://schema.org/FreeReturn',
            },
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
