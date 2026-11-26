import { MetadataRoute } from 'next';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { getAllBlogPostSlugs } from '@/data/blogArticles';

// ==========================================================
// Générateur Sitemap XML dynamique de Production — naaya
// Référence l'ensemble des pages publiques, catégories et fiches produits
// ==========================================================

function getFirestoreForBuild() {
    const firebaseConfig = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };
    if (!firebaseConfig.apiKey) return null;
    try {
        const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
        return getFirestore(app);
    } catch (e) {
        console.error("[Sitemap] Erreur d'initialisation Firebase :", e);
        return null;
    }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://my-naaya.com';
    const now = new Date();

    // 1. Pages Principales & Commerciales
    const mainPages: MetadataRoute.Sitemap = [
        { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
        { url: `${baseUrl}/campagne-ulule/`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
        { url: `${baseUrl}/boutique/`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
        { url: `${baseUrl}/boutique/age-3-5-ans/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
        { url: `${baseUrl}/boutique/age-6-8-ans/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
        { url: `${baseUrl}/professionnels/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/notre-histoire/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/notre-mission/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/blog/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
        { url: `${baseUrl}/contact/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/faq/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
        { url: `${baseUrl}/faq/commandes/`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
        { url: `${baseUrl}/faq/technique/`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
        { url: `${baseUrl}/faq/utilisation/`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
        { url: `${baseUrl}/partenaires/`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    ];

    // 2. Articles de Blog dynamiques (Le carnet des veillées naaya)
    const blogArticles: string[] = getAllBlogPostSlugs();
    const blogPages: MetadataRoute.Sitemap = blogArticles.map(slug => ({
        url: `${baseUrl}/blog/${slug}/`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.7,
    }));

    // 3. Pages Légales
    const legalPages: MetadataRoute.Sitemap = [
        { url: `${baseUrl}/cgv/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/mentions-legales/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/politique-de-confidentialite/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/conditions-generales-utilisation/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/gestion-des-cookies/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    ];

    // 4. Produits dynamiques issus de Firestore
    const productPages: MetadataRoute.Sitemap = [
        {
            url: `${baseUrl}/produits/boite-histoire-naaya/`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.9,
        }
    ];

    // 5. Histoires audio dynamiques du catalogue public
    const audioPages: MetadataRoute.Sitemap = [];

    try {
        const db = getFirestoreForBuild();
        if (db) {
            // Récupération des produits
            const querySnapshot = await getDocs(collection(db, "products"));
            querySnapshot.forEach((doc) => {
                const slug = doc.data().slug;
                if (slug && slug !== 'boite-histoire-naaya') {
                    productPages.push({
                        url: `${baseUrl}/produits/${slug}/`,
                        lastModified: now,
                        changeFrequency: 'weekly',
                        priority: 0.8
                    });
                }
            });

            // Récupération des histoires audio publiques
            const audioSnapshot = await getDocs(collection(db, "audios"));
            audioSnapshot.forEach((doc) => {
                const slug = doc.data().slug || doc.id;
                if (slug) {
                    audioPages.push({
                        url: `${baseUrl}/audio/${slug}/`,
                        lastModified: now,
                        changeFrequency: 'weekly',
                        priority: 0.8,
                    });
                }
            });
        }
    } catch (error) {
        console.warn("[Sitemap] Utilisation des données statiques de secours :", error);
    }

    return [...mainPages, ...productPages, ...audioPages, ...blogPages, ...legalPages];
}
