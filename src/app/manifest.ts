import type { MetadataRoute } from 'next';

/**
 * Manifest Web officiel pour naaya (Progressive Web App).
 * Permet l'installation sur smartphones (iOS / Android) et ordinateurs.
 * Conforme aux standards W3C et aux spécifications Next.js App Router.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'naaya - La boîte à histoires sans écran',
    short_name: 'naaya',
    description: 'La conteuse audio éco-conçue qui fait voyager les enfants de 3 à 8 ans à travers les cultures du monde.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fffce8', // Cream naaya
    theme_color: '#e96652', // Couleur identitaire naaya
    orientation: 'portrait-primary',
    lang: 'fr',
    dir: 'ltr',
    scope: '/',
    categories: ['education', 'entertainment', 'kids'],
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
