// =============================================
// Page dynamique /produits/[slug]
// Compatible avec output: "export" (Firebase Hosting)
// =============================================
// generateStaticParams() s'exécute au BUILD :
//   → lit tous les slugs depuis Firestore
//   → génère un fichier HTML statique par slug
// Le composant ProductContent fetchera les données
// au RUNTIME côté navigateur (Client Component).
// =============================================

import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, getDocs, query, where } from "firebase/firestore";
import ProductContent from "./ProductContent";
import ProductJsonLd from "@/components/seo/ProductJsonLd";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

// ── Initialisation Firebase (uniquement côté serveur / build) ──
// On initialise une instance dédiée au build (SSG) pour ne pas
// confondre avec l'instance client de src/lib/firebase.ts
function getFirestoreForBuild() {
    const firebaseConfig = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };
    
    // Si l'API key manque, on retourne null pour éviter un crash serveur (SSR/build)
    if (!firebaseConfig.apiKey) {
        console.warn("getFirestoreForBuild: API_KEY manquante, Firebase ignoré.");
        return null;
    }

    try {
        const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
        return getFirestore(app);
    } catch (error) {
        console.error("getFirestoreForBuild: Erreur initialisation Firebase", error);
        return null;
    }
}

// ──────────────────────────────────────────────
// Configuration dynamique ISR (Incremental Static Regeneration)
// dynamicParams = true : Tout nouveau produit ajouté dans Firestore s'affiche instantanément sans re-build
// ──────────────────────────────────────────────
export const dynamicParams = true;
export const revalidate = 60; // Revalidation en arrière-plan toutes les 60 secondes

// ── Utilitaire de timeout pour Firestore (Server-side) ──
function withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> {
    let timeoutId: NodeJS.Timeout;
    const timeoutPromise = new Promise<T>((resolve) => {
        timeoutId = setTimeout(() => {
            console.warn(`Firestore timeout après ${timeoutMs}ms. Utilisation du fallback.`);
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

// ──────────────────────────────────────────────
// generateStaticParams() — OBLIGATOIRE avec output: "export"
// Lit tous les slugs depuis Firestore au moment du build
// et retourne la liste des pages à pré-générer.
// ──────────────────────────────────────────────
export async function generateStaticParams() {
    const DEFAULT_PATH = [{ slug: "boite-histoire-naaya" }];
    
    try {
        const db = getFirestoreForBuild();
        if (!db) return DEFAULT_PATH;

        const fetchPromise = (async () => {
            const querySnapshot = await getDocs(collection(db, "products"));
            const paths: { slug: string }[] = [];
            querySnapshot.forEach((doc) => {
                const slug = doc.data().slug;
                if (slug) paths.push({ slug });
            });
            return paths.length > 0 ? paths : DEFAULT_PATH;
        })();

        // On attend max 2 secondes pour le build
        return await withTimeout(fetchPromise, 2000, DEFAULT_PATH);
    } catch (error) {
        console.error("Erreur generateStaticParams:", error);
        return DEFAULT_PATH;
    }
}

// ──────────────────────────────────────────────
// Metadata SEO dynamique selon le slug
// ──────────────────────────────────────────────
export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const DEFAULT_METADATA: Metadata = {
        title: "Produit naaya",
        description: "Découvrez nos produits naaya, conteuses audio éco-conçues pour enfants.",
        robots: { index: true, follow: true },
        alternates: {
            canonical: `/produits/${slug}/`,
        }
    };

    try {
        const db = getFirestoreForBuild();
        if (!db) return DEFAULT_METADATA;

        const fetchMetadata = (async (): Promise<Metadata> => {
            const q = query(collection(db, "products"), where("slug", "==", slug));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const product = querySnapshot.docs[0].data();
                return {
                    title: product.seo?.title || product.name || "Produit naaya",
                    description: product.seo?.description || product.description || "Découvrez nos produits naaya.",
                    openGraph: {
                        title: product.seo?.title || product.name,
                        description: product.seo?.description || product.description,
                        images: product.seo?.image ? [{ url: product.seo.image }] : [],
                    },
                    robots: {
                        index: true,
                        follow: true,
                    },
                    alternates: {
                        canonical: `/produits/${slug}/`,
                    }
                };
            }
            return DEFAULT_METADATA;
        })();

        // On attend max 1.5 seconde pour les métadonnées
        return await withTimeout(fetchMetadata, 1500, DEFAULT_METADATA);
    } catch (error) {
        console.error("Erreur generateMetadata:", error);
        return DEFAULT_METADATA;
    }
}

// ──────────────────────────────────────────────
// Page produit dynamique
// ──────────────────────────────────────────────
interface Props {
    params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: Props) {
    const { slug } = await params;

    // Sécurité — slug vide ou mal formé
    if (!slug || slug.trim() === "") {
        notFound();
    }

    return (
        <>
            {/* Données structurées JSON-LD pour le SEO (côté serveur) */}
            <ProductJsonLd
                name="Boîte à histoires naaya"
                description="Conteuse audio sans écran et éco-conçue pour enfants de 3 à 10 ans. Histoires calmes, éveil musical et découverte du monde."
                image="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54"
                price="69.99"
                currency="EUR"
                brand="naaya"
                sku={`naaya-${slug}`}
                offerUrl={`https://my-naaya.com/produits/${slug}`}
                availability="InStock"
            />

            {/* Contenu dynamique — fetche Firestore au runtime (navigateur) */}
            <ProductContent slug={slug} />
        </>
    );
}
