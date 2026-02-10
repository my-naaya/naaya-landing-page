import { WPPost, WPPage } from '../types/wordpress';
export type { WPPost, WPPage };

// Configuration de l'API WordPress
// NOTE: Le domaine blog.my-naaya.com n'existe plus. API désactivée.
const WP_API_BASE_URL = null; // "https://blog.my-naaya.com/wp-json/wp/v2";

/**
 * Erreur personnalisée pour l'API WordPress
 */
export class WPError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = 'WPError';
    }
}

/**
 * Récupère une liste d'articles de blog
 * @param params Paramètres de requête optionnels (page, per_page, etc.)
 */
export const getPosts = async (params: Record<string, string | number> = {}): Promise<WPPost[]> => {
    // Si l'API est désactivée, on retourne un tableau vide
    if (!WP_API_BASE_URL) {
        return [];
    }
    try {
        // On ajoute _embed pour récupérer les images à la une et les auteurs en une seule requête
        const queryParams = new URLSearchParams({
            _embed: 'true',
            status: 'publish',
            ...Object.entries(params).reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {})
        });

        const response = await fetch(`${WP_API_BASE_URL}/posts?${queryParams.toString()}`);

        if (!response.ok) {
            throw new WPError(response.status, `Erreur lors de la récupération des articles: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('getPosts error:', error);
        throw error;
    }
};

/**
 * Récupère un article unique par son slug
 * @param slug Le slug de l'article (ex: "mon-super-article")
 */
export const getPostBySlug = async (slug: string): Promise<WPPost | null> => {
    if (!WP_API_BASE_URL) {
        return null;
    }
    try {
        const queryParams = new URLSearchParams({
            _embed: 'true',
            slug: slug,
            status: 'publish'
        });

        const response = await fetch(`${WP_API_BASE_URL}/posts?${queryParams.toString()}`);

        if (!response.ok) {
            throw new WPError(response.status, `Erreur lors de la récupération de l'article: ${response.statusText}`);
        }

        const posts: WPPost[] = await response.json();

        // L'API renvoie toujours un tableau, même pour une recherche par slug
        return posts.length > 0 ? posts[0] : null;
    } catch (error) {
        console.error(`getPostBySlug error [${slug}]:`, error);
        throw error;
    }
};

/**
 * Récupère une page statique par son slug (pour les pages légales, etc.)
 * @param slug Le slug de la page (ex: "mentions-legales")
 */
export const getPageBySlug = async (slug: string): Promise<WPPage | null> => {
    if (!WP_API_BASE_URL) {
        return null;
    }
    try {
        const queryParams = new URLSearchParams({
            slug: slug,
            status: 'publish'
        });

        const response = await fetch(`${WP_API_BASE_URL}/pages?${queryParams.toString()}`);

        if (!response.ok) {
            throw new WPError(response.status, `Erreur lors de la récupération de la page: ${response.statusText}`);
        }

        const pages: WPPage[] = await response.json();

        return pages.length > 0 ? pages[0] : null;
    } catch (error) {
        console.error(`getPageBySlug error [${slug}]:`, error);
        throw error;
    }
};

/**
 * Utilitaire pour extraire l'URL de l'image mise en avant
 */
export const getFeaturedImage = (post: WPPost): string | null => {
    if (post._embedded && post._embedded['wp:featuredmedia'] && post._embedded['wp:featuredmedia'].length > 0) {
        const media = post._embedded['wp:featuredmedia'][0];
        // Préférer la taille 'large' ou 'medium_large' si disponible, sinon l'originale
        return media.source_url;
    }
    return null;
};
