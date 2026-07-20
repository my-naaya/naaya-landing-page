import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    const baseUrl = 'https://my-naaya.com';

    return {
        rules: {
            userAgent: '*',
            allow: [
                '/',
                '/contact/',
                '/mentions-legales/',
                '/politique-de-confidentialite/',
                '/conditions-generales-utilisation/',
                '/gestion-des-cookies/',
            ],
            disallow: [
                // Pages à bloquer temporairement jusqu'au lancement officiel de septembre
                '/boutique/',
                '/produits/',
                '/blog/',
                '/notre-histoire/',
                '/notre-mission/',

                // Pages système, tunnels et privées (à bloquer définitivement)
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

/*
========================================================================
VERSION DE SEPTEMBRE (À DÉCOMMENTER LA VEILLE DU LANCEMENT)
========================================================================

export default function robots(): MetadataRoute.Robots {
    const baseUrl = 'https://my-naaya.com';

    return {
        rules: {
            userAgent: '*',
            allow: '/', // Autorise l'exploration de tout le site public
            disallow: [
                // Uniquement les pages privées, tunnels ou système à bloquer définitivement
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
========================================================================
*/
