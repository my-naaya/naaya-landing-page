import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://my-naaya.com';

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1,
        },
        // {
        //     url: `${baseUrl}/boutique`,
        //     lastModified: new Date(),
        //     changeFrequency: 'weekly',
        //     priority: 0.9,
        // },
        // {
        //     url: `${baseUrl}/produits/naaya`,
        //     lastModified: new Date(),
        //     changeFrequency: 'weekly',
        //     priority: 0.9,
        // },
        {
            url: `${baseUrl}/notre-histoire`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/mentions-legales`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/politique-de-confidentialite`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/conditions-generales-utilisation`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/gestion-des-cookies`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.5,
        },
    ];
}
