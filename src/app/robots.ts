import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/remerciement', '/test-auth', '/api/'],
        },
        sitemap: 'https://my-naaya.com/sitemap.xml',
    };
}
