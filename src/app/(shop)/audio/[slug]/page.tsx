// =============================================
// Page dynamique /audio/[slug]
// Compatible avec output: "export" (Firebase Hosting)
// =============================================

import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, getDocs, query, where } from "firebase/firestore";
import AudioContent from "./AudioContent";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

// ── Initialisation Firebase (uniquement côté serveur / build) ──
function getFirestoreForBuild() {
    const firebaseConfig = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };
    
    if (!firebaseConfig.apiKey) {
        return null;
    }

    try {
        const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
        return getFirestore(app);
    } catch (error) {
        console.error("getFirestoreForBuild: Erreur", error);
        return null;
    }
}

// OBLIGATOIRE avec output: "export"
export const dynamicParams = false;

// Utilitaire de timeout
function withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> {
    let timeoutId: NodeJS.Timeout;
    const timeoutPromise = new Promise<T>((resolve) => {
        timeoutId = setTimeout(() => {
            resolve(fallback);
        }, timeoutMs);
    });

    return Promise.race([
        promise.then((result) => {
            clearTimeout(timeoutId);
            return result;
        }),
        timeoutPromise
    ]);
}

// generateStaticParams() — OBLIGATOIRE avec output: "export"
export async function generateStaticParams() {
    const DEFAULT_PATH = [{ slug: "la-petite-graine" }];
    
    try {
        const db = getFirestoreForBuild();
        if (!db) return DEFAULT_PATH;

        const fetchPromise = (async () => {
            const querySnapshot = await getDocs(collection(db, "audios"));
            const paths: { slug: string }[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                const slug = data.slug || doc.id;
                if (slug) paths.push({ slug });
            });
            return paths.length > 0 ? paths : DEFAULT_PATH;
        })();

        return await withTimeout(fetchPromise, 1500, DEFAULT_PATH);
    } catch (error) {
        console.error("Erreur generateStaticParams:", error);
        return DEFAULT_PATH;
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
        const db = getFirestoreForBuild();
        if (!db) return DEFAULT_METADATA;

        const fetchMetadata = (async (): Promise<Metadata> => {
            const q = query(collection(db, "audios"), where("slug", "==", slug));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const audio = querySnapshot.docs[0].data();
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
        })();

        return await withTimeout(fetchMetadata, 1500, DEFAULT_METADATA);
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
