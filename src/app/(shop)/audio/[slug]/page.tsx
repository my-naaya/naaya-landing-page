// =============================================
// Page dynamique /audio/[slug]
// Compatible avec output: "export" (Firebase Hosting)
// =============================================

import { getAdminFirestore } from "@/lib/firebase-admin";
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
    // 1. Essai avec Firebase Admin (initialisation centralisée)
    try {
        const db = getAdminFirestore();
        return { type: 'admin', db };
    } catch (e) {
        console.warn("⚠️ getDbForBuild: Échec Admin SDK, passage au Client SDK.", e);
    }

    // 2. Fallback SDK Client
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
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

// Configuration ISR (Incremental Static Regeneration)
// dynamicParams = true : Toute nouvelle histoire ajoutée dans Firestore s'affiche instantanément sans re-build
export const dynamicParams = true;
export const revalidate = 60; // Revalidation en arrière-plan toutes les 60 secondes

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
    const canonicalUrl = `https://my-naaya.com/audio/${slug}/`;
    const DEFAULT_METADATA: Metadata = {
        title: "Histoire audio naaya | Conte audio pour enfants sans écran",
        description: "Découvrez nos histoires audio et contes immersifs naaya pour enfants de 3 à 8 ans. Éveil culturel et imagination sans ondes.",
        alternates: {
            canonical: canonicalUrl,
        },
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
            const title = audio.seo?.title || audio.title || audio.titre || "Histoire audio naaya";
            const description = audio.seo?.description || audio.description || "Découvrez une nouvelle aventure naaya.";
            const images = audio.cover_image || audio.image_url ? [{ url: audio.cover_image || audio.image_url }] : [];

            return {
                title,
                description,
                alternates: {
                    canonical: canonicalUrl,
                },
                openGraph: {
                    title,
                    description,
                    url: canonicalUrl,
                    images,
                    siteName: "naaya",
                    locale: "fr_FR",
                    type: "article",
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
