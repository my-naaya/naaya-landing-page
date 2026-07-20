import { MetadataRoute } from 'next';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Configuration Firebase pour le build (à décommenter en septembre pour l'indexation dynamique des produits)
/*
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
        console.error("Erreur sitemap Firebase init", e);
        return null;
    }
}
*/

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://my-naaya.com';
    const now = new Date();

    // 1. Pages actives en production (Actuellement indexées)
    const activePages: MetadataRoute.Sitemap = [
        { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
        { url: `${baseUrl}/contact/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/mentions-legales/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/politique-de-confidentialite/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/conditions-generales-utilisation/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/gestion-des-cookies/`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    ];

    // 2. Préparation pour septembre (Pages boutique, blog et produits)
    // A DÉCOMMENTER LA VEILLE DU LANCEMENT :
    /*
    const launchPages: MetadataRoute.Sitemap = [
        { url: `${baseUrl}/boutique/`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
        { url: `${baseUrl}/blog/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
        { url: `${baseUrl}/notre-histoire/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
        { url: `${baseUrl}/notre-mission/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    ];

    let productPages: MetadataRoute.Sitemap = [];
    try {
        const db = getFirestoreForBuild();
        if (db) {
            const querySnapshot = await getDocs(collection(db, "products"));
            querySnapshot.forEach((doc) => {
                const slug = doc.data().slug;
                if (slug) {
                    productPages.push({
                        url: `${baseUrl}/produits/${slug}/`,
                        lastModified: now,
                        changeFrequency: 'weekly',
                        priority: 0.8
                    });
                }
            });
        }
    } catch (error) {
        console.error("Erreur sitemap dynamique produits :", error);
    }

    return [...activePages, ...launchPages, ...productPages];
    */

    return activePages;
}
