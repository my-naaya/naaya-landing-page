import { MetadataRoute } from 'next';

// ==========================================================
// Configuration robots.txt de Production — Naaya
// Autorise l'indexation de tout le contenu public
// Bloque strictement les accès aux routes privées, d'administration et tunnels
// ==========================================================

export default function robots(): MetadataRoute.Robots {
    const baseUrl = 'https://my-naaya.com';

    return {
        rules: {
            userAgent: '*',
            allow: '/', // Autorise l'exploration de toutes les pages publiques
            disallow: [
                // Routes API internes
                '/api/',
                
                // Espace client & authentification
                '/dashboard/',
                '/connexion/',
                
                // Back-office & Studio d'enregistrement interne
                '/naaya-admin-control/',
                '/studio/',
                
                // Tunnel de commande et paiement Stripe
                '/checkout/',
                '/panier/',
                '/remerciement/',
                '/success/',
                
                // Studio invité privé (accessible uniquement par token secret)
                '/enregistrer/',
                
                // Formulaire d'avis interne
                '/feedback/',
                
                // Routes de test ou événementielles
                '/test-auth',
                '/salon/',
            ],
        },
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}
