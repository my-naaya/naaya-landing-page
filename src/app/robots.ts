import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    const baseUrl = 'https://my-naaya.com';

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: [
                '/api/',
                '/dashboard/',
                '/naaya-admin-control/',
                '/checkout/',
                '/panier/',
                '/remerciement/',
                '/success/',
                '/test-auth',
            ],
        },
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}
