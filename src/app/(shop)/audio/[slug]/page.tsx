// =============================================
// Page dynamique /audio/[slug]
// Compatible avec output: "export" (Firebase Hosting)
// =============================================

import { initializeApp as initAdmin, getApps as getAdminApps, cert } from "firebase-admin/app";
import { getFirestore as getAdminFirestore } from "firebase-admin/firestore";
import { initializeApp as initClient, getApps as getClientApps } from "firebase/app";
import { getFirestore as getClientFirestore, collection, getDocs } from "firebase/firestore";
import AudioContent from "./AudioContent";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

/**
 * Initialisation hybride pour le build statique.
 * Priorité au SDK Admin (plus stable en Node), fallback sur SDK Client.
 */
async function getDbForBuild() {
    // 1. Essai avec Firebase Admin
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    let privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;

    if (projectId && clientEmail && privateKey) {
        try {
            if (getAdminApps().length === 0) {
                // Nettoyage ultra-robuste de la clé privée
                // 1. Suppression des guillemets éventuels
                let cleanKey = privateKey.trim();
                if (cleanKey.startsWith('"') && cleanKey.endsWith('"')) {
                    cleanKey = cleanKey.substring(1, cleanKey.length - 1);
                }
                // 2. Remplacement des doubles anti-slash \\n par de vrais sauts de ligne
                // et gestion des \n simples déjà présents
                cleanKey = cleanKey.replace(/\\\\n/g, "\n").replace(/\\n/g, "\n");
                
                initAdmin({
                    credential: cert({ projectId, clientEmail, privateKey: cleanKey }),
                    projectId
                });
            }
            return { type: 'admin', db: getAdminFirestore() };
        } catch (e) {
            console.warn("⚠️ getDbForBuild: Échec Admin SDK, passage au Client SDK.", e);
        }
    }

    // 2. Fallback SDK Client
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
            console.error("❌ getDbForBuild: Échec total (Admin & Client).", e);
        }
    }

    return null;
}

// OBLIGATOIRE avec output: "export"
// true = autorise la génération de pages à la volée si non présentes au build
export const dynamicParams = true;

// generateStaticParams() — Pré-génération au BUILD
export async function generateStaticParams() {
    console.log("🚀 generateStaticParams (audio): Démarrage...");
    
    try {
        const connection = await getDbForBuild();
        if (!connection) {
            console.warn("⚠️ generateStaticParams (audio): Aucune connexion Firebase au build.");
            return [];
        }

        const { type, db } = connection;
        const paths: { slug: string }[] = [];

        if (type === 'admin') {
            const snapshot = await (db as any).collection("audios").get();
            snapshot.forEach((doc: any) => {
                const slug = doc.data().slug || doc.id;
                if (slug) paths.push({ slug });
            });
        } else {
            const querySnapshot = await getDocs(collection(db as any, "audios"));
            querySnapshot.forEach((doc) => {
                const slug = doc.data().slug || doc.id;
                if (slug) paths.push({ slug });
            });
        }

        console.log(`✅ generateStaticParams (audio): ${paths.length} slugs pré-générés via ${type}.`);
        return paths;
    } catch (error) {
        console.error("❌ Erreur generateStaticParams (audio):", error);
        return [];
    }
}

// Metadata SEO dynamique
export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const DEFAULT_METADATA: Metadata = {
        title: "Histoire audio naaya",
        description: "Découvrez nos histoires audio pour enfants.",
    };

    try {
        const connection = await getDbForBuild();
        if (!connection) return DEFAULT_METADATA;

        const { type, db } = connection;
        let audio: any = null;

        if (type === 'admin') {
            const snapshot = await (db as any).collection("audios").where("slug", "==", slug).get();
            if (!snapshot.empty) audio = snapshot.docs[0].data();
        } else {
            // Implémentation client si nécessaire, mais au build on préfère admin
        }

        if (audio) {
            return {
                title: audio.seo?.title || audio.title || audio.titre || "Histoire audio naaya",
                description: audio.seo?.description || audio.description || "Découvrez une nouvelle aventure naaya.",
                openGraph: {
                    title: audio.seo?.title || audio.title || audio.titre,
                    description: audio.seo?.description || audio.description,
                    images: audio.cover_image || audio.image_url ? [{ url: audio.cover_image || audio.image_url }] : [],
                },
            };
        }
        return DEFAULT_METADATA;
    } catch (error) {
        return DEFAULT_METADATA;
    }
}

interface Props {
    params: Promise<{ slug: string }>;
}

export default async function AudioPage({ params }: Props) {
    const { slug } = await params;

    if (!slug) {
        notFound();
    }

    return <AudioContent slug={slug} />;
}
