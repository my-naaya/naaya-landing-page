import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/remerciement', '/test-auth', '/n8n-webhook', '/api/'],
        },
        sitemap: 'https://my-naaya.com/sitemap.xml',
    };
}
