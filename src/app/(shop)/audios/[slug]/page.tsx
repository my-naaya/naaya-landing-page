// =============================================
// Page dynamique /audios/[slug]
// Compatible avec output: "export" (Firebase Hosting)
// =============================================

import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, getDocs, query, where } from "firebase/firestore";
import AudioProductContent from "./AudioProductContent";
import ProductJsonLd from "@/components/seo/ProductJsonLd";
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
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    return getFirestore(app);
}

export const dynamicParams = false;

/**
 * Génération des chemins au BUILD
 */
export async function generateStaticParams() {
    try {
        const db = getFirestoreForBuild();
        const querySnapshot = await getDocs(collection(db, "audios"));
        const paths: { slug: string }[] = [];
        querySnapshot.forEach((doc) => {
            const slug = doc.data().slug;
            if (slug) paths.push({ slug });
        });
        
        // Fallback pour le build si vide
        if (paths.length === 0) {
            return [{ slug: "mystere-foret-enchantee" }];
        }
        return paths;
    } catch (e) {
        console.error("Build Error generateStaticParams (audios):", e);
        return [{ slug: "mystere-foret-enchantee" }];
    }
}

/**
 * Metadata SEO dynamique
 */
export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    try {
        const db = getFirestoreForBuild();
        const q = query(collection(db, "audios"), where("slug", "==", slug));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            const audio = querySnapshot.docs[0].data();
            return {
                title: `${audio.title} | Histoire Audio Naaya`,
                description: audio.description?.substring(0, 160) || "Découvrez nos histoires audio pour enfants.",
                openGraph: {
                    title: audio.title,
                    description: audio.description?.substring(0, 160),
                    images: audio.cover_image ? [{ url: audio.cover_image }] : [],
                },
            };
        }
    } catch (e) {
        console.error("Metadata error (audios):", e);
    }

    return {
        title: "Histoire Audio Naaya",
        description: "Découvrez nos histoires audio pour enfants.",
    };
}

/**
 * Page Produit Audio
 */
export default async function AudioPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;

    if (!slug) notFound();

    // On récupère les données au build pour le JSON-LD
    let audioData = null;
    try {
        const db = getFirestoreForBuild();
        const q = query(collection(db, "audios"), where("slug", "==", slug));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            audioData = querySnapshot.docs[0].data();
        }
    } catch (e) {
        console.error("Error fetching audio data for JSON-LD:", e);
    }

    return (
        <>
            {/* Données structurées pour le SEO */}
            {audioData && (
                <ProductJsonLd
                    name={audioData.title}
                    description={audioData.description?.substring(0, 160)}
                    image={audioData.cover_image || "/assets/logo.png"}
                    price={audioData.price?.toString() || "4.99"}
                    currency="EUR"
                    brand="naaya"
                    sku={`audio-${slug}`}
                    offerUrl={`https://my-naaya.com/audios/${slug}`}
                    availability="InStock"
                />
            )}
            
            {/* Contenu de la page (Client Component) */}
            <AudioProductContent slug={slug} />
        </>
    );
}
