export interface LegalPageConfig {
    path: string;       // La route dans l'app React (ex: /mentions-legales)
    wpSlug: string;     // Le slug de la page dans WordPress
    title?: string;     // Titre fallback ou pour le SEO
}

// Configuration centrale des pages légales
// Pour ajouter une page : ajoutez simplement une entrée dans ce tableau + vérifiez le slug dans WordPress
export const legalPagesConfig: LegalPageConfig[] = [
    {
        path: '/mentions-legales',
        wpSlug: 'mentions-legales',
        title: 'Mentions Légales'
    },
    {
        path: '/cgv',
        wpSlug: 'cgv', // Conditions Générales de Vente
        title: 'Conditions Générales de Vente'
    },
    {
        path: '/cgu',
        wpSlug: 'cgu', // Conditions Générales d'Utilisation
        title: "Conditions Générales d'Utilisation"
    },
    {
        path: '/politique-de-confidentialite',
        wpSlug: 'politique-de-confidentialite',
        title: 'Politique de Confidentialité'
    },
    {
        path: '/cookies',
        wpSlug: 'politique-cookies', // Slug probable, à vérifier dans WP
        title: 'Gestion des Cookies'
    }
];
