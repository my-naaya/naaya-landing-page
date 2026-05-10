import { MetadataRoute } from 'next';
import { initializeApp as initAdmin, getApps as getAdminApps, cert } from "firebase-admin/app";
import { getFirestore as getAdminFirestore } from "firebase-admin/firestore";
import { initializeApp as initClient, getApps as getClientApps } from "firebase/app";
import { getFirestore as getClientFirestore, collection, getDocs } from "firebase/firestore";

/**
 * Initialisation hybride pour le build statique (Sitemap).
 */
async function getDbForBuild() {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    let privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;

    if (projectId && clientEmail && privateKey) {
        try {
            if (getAdminApps().length === 0) {
                if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
                    privateKey = privateKey.substring(1, privateKey.length - 1);
                }
                privateKey = privateKey.replace(/\\\\n/g, "\n").replace(/\\n/g, "\n");
                initAdmin({
                    credential: cert({ projectId, clientEmail, privateKey }),
                    projectId
                });
            }
            return { type: 'admin', db: getAdminFirestore() };
        } catch (e) {
            console.warn("⚠️ Sitemap: Échec Admin SDK, passage au Client SDK.");
        }
    }

    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (apiKey) {
        try {
            const config = {
                apiKey,
                authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
                projectId,
                storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
                messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
                appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
            };
            const app = getClientApps().length === 0 ? initClient(config) : getClientApps()[0];
            return { type: 'client', db: getClientFirestore(app) };
        } catch (e) {
            console.error("❌ Sitemap: Échec total (Admin & Client).", e);
        }
    }

    return null;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://my-naaya.com';
    const now = new Date();

    // 1. Pages Statiques
    const staticPages: MetadataRoute.Sitemap = [
        { url: baseUrl, lastModified: now, changeFrequency: 'daily', priority: 1 },
        { url: `${baseUrl}/boutique`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
        { url: `${baseUrl}/notre-mission`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/notre-histoire`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
        { url: `${baseUrl}/partenaires`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
        { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
        { url: `${baseUrl}/studio`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
        { url: `${baseUrl}/salon`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
        { url: `${baseUrl}/mentions-legales`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/politique-de-confidentialite`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/conditions-generales-utilisation`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
        { url: `${baseUrl}/gestion-des-cookies`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    ];

    // 2. Pages Dynamiques (Produits et Audios)
    let dynamicPages: MetadataRoute.Sitemap = [];

    try {
        const connection = await getDbForBuild();
        if (connection) {
            const { type, db } = connection;

            // Fetch Produits
            if (type === 'admin') {
                const prodSnap = await (db as any).collection("products").get();
                prodSnap.forEach((doc: any) => {
                    const slug = doc.data().slug || doc.id;
                    if (slug) dynamicPages.push({
                        url: `${baseUrl}/produits/${slug}`,
                        lastModified: now,
                        changeFrequency: 'weekly',
                        priority: 0.9
                    });
                });

                const audioSnap = await (db as any).collection("audios").get();
                audioSnap.forEach((doc: any) => {
                    const slug = doc.data().slug || doc.id;
                    if (slug) dynamicPages.push({
                        url: `${baseUrl}/audio/${slug}`,
                        lastModified: now,
                        changeFrequency: 'weekly',
                        priority: 0.8
                    });
                });
            } else {
                const prodSnap = await getDocs(collection(db as any, "products"));
                prodSnap.forEach((doc) => {
                    const slug = doc.data().slug || doc.id;
                    if (slug) dynamicPages.push({
                        url: `${baseUrl}/produits/${slug}`,
                        lastModified: now,
                        changeFrequency: 'weekly',
                        priority: 0.9
                    });
                });

                const audioSnap = await getDocs(collection(db as any, "audios"));
                audioSnap.forEach((doc) => {
                    const slug = doc.data().slug || doc.id;
                    if (slug) dynamicPages.push({
                        url: `${baseUrl}/audio/${slug}`,
                        lastModified: now,
                        changeFrequency: 'weekly',
                        priority: 0.8
                    });
                });
            }
        }
    } catch (error) {
        console.error("❌ Erreur génération sitemap dynamique:", error);
    }

    return [...staticPages, ...dynamicPages];
}
