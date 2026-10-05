// =============================================
// Page dynamique /audio/[slug]
// Compatible avec output: "export" (Firebase Hosting)
// =============================================

import { getAdminFirestore } from "@/lib/firebase-admin";
import { initializeApp as initClient, getApps as getClientApps } from "firebase/app";
import { getFirestore as getClientFirestore, collection, getDocs } from "firebase/firestore";
import type { Firestore as AdminFirestore, DocumentData } from "firebase-admin/firestore";
import type { Firestore as ClientFirestore } from "firebase/firestore";
import AudioContent, { type AudioData } from "./AudioContent";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type DbConnection = 
    | { type: 'admin'; db: AdminFirestore }
    | { type: 'client'; db: ClientFirestore };

/**
 * Initialisation hybride pour le build statique.
 * Priorité au SDK Admin (plus stable en Node), fallback sur SDK Client.
 */
async function getDbForBuild(): Promise<DbConnection | null> {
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

/**
 * Récupère les données d'une histoire par son slug côté serveur (Admin SDK prioritaire).
 * Vérifie d'abord la collection "audios", puis "storyTemplates".
 */
async function fetchAudioBySlug(slug: string): Promise<AudioData | null> {
    try {
        const connection = await getDbForBuild();
        if (!connection) return null;

        const { type, db } = connection;

        if (type === 'admin') {
            // 1. Chercher dans audios
            let snapshot = await db.collection("audios").where("slug", "==", slug).get();
            if (snapshot.empty) {
                const docSnap = await db.collection("audios").doc(slug).get();
                if (docSnap.exists) {
                    const d = docSnap.data() as DocumentData;
                    return { ...d, id: docSnap.id, slug: d.slug || docSnap.id } as AudioData;
                }
            } else {
                const docSnap = snapshot.docs[0];
                const d = docSnap.data() as DocumentData;
                return { ...d, id: docSnap.id, slug: d.slug || docSnap.id } as AudioData;
            }

            // 2. Chercher dans storyTemplates
            snapshot = await db.collection("storyTemplates").where("slug", "==", slug).get();
            if (snapshot.empty) {
                const docSnap = await db.collection("storyTemplates").doc(slug).get();
                if (docSnap.exists) {
                    const d = docSnap.data() as DocumentData;
                    return {
                        id: docSnap.id,
                        slug: d.slug || docSnap.id,
                        title: d.title || d.titre,
                        price: d.price ?? d.prix ?? 0,
                        description: d.description || '',
                        duration: d.duration || d.duree || '',
                        age: d.ageRange || d.age || '',
                        cover_image: d.coverImage || d.cover_image || d.image_url || '',
                        preview_url: d.previewUrl || d.preview_url || '',
                        author: d.author,
                        narrator: d.narrator,
                        univers: d.category || d.univers,
                    };
                }
            } else {
                const docSnap = snapshot.docs[0];
                const d = docSnap.data() as DocumentData;
                return {
                    id: docSnap.id,
                    slug: d.slug || docSnap.id,
                    title: d.title || d.titre,
                    price: d.price ?? d.prix ?? 0,
                    description: d.description || '',
                    duration: d.duration || d.duree || '',
                    age: d.ageRange || d.age || '',
                    cover_image: d.coverImage || d.cover_image || d.image_url || '',
                    preview_url: d.previewUrl || d.preview_url || '',
                    author: d.author,
                    narrator: d.narrator,
                    univers: d.category || d.univers,
                };
            }
        }
    } catch (e) {
        console.warn("⚠️ fetchAudioBySlug: échec lors de la récupération serveur", e);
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
            const snapshot = await db.collection("audios").get();
            snapshot.forEach((doc) => {
                const slug = doc.data().slug || doc.id;
                if (slug) paths.push({ slug });
            });

            // Inclure également les storyTemplates préexistants
            const templatesSnap = await db.collection("storyTemplates").get();
            templatesSnap.forEach((doc) => {
                const slug = doc.data().slug || doc.id;
                if (slug && !paths.some(p => p.slug === slug)) paths.push({ slug });
            });
        } else {
            const querySnapshot = await getDocs(collection(db, "audios"));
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
        const audio = await fetchAudioBySlug(slug);

        if (audio) {
            const title = (audio as any).seo?.title || audio.title || audio.titre || "Histoire audio naaya";
            const description = (audio as any).seo?.description || audio.description || "Découvrez une nouvelle aventure naaya.";
            const imageUrl = audio.cover_image || audio.image_url;
            const images = imageUrl ? [{ url: imageUrl }] : [];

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
    } catch {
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

    const initialAudio = await fetchAudioBySlug(slug);

    return <AudioContent slug={slug} initialAudio={initialAudio} />;
}
