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
// configuration — OBLIGATOIRE avec output: "export"
// Empêche la génération de pages à la volée (ISR).
// ──────────────────────────────────────────────
export const dynamicParams = false;

// ──────────────────────────────────────────────
// generateStaticParams() — OBLIGATOIRE avec output: "export"
// Lit tous les slugs depuis Firestore au moment du build
// et retourne la liste des pages à pré-générer.
// ──────────────────────────────────────────────
export async function generateStaticParams() {
    try {
        const db = getFirestoreForBuild();
        if (!db) return [{ slug: "boite-histoire-naaya" }];

        const querySnapshot = await getDocs(collection(db, "products"));
        const paths: { slug: string }[] = [];
        querySnapshot.forEach((doc) => {
            const slug = doc.data().slug;
            if (slug) {
                paths.push({ slug });
            }
        });
        
        if (paths.length === 0) {
            return [{ slug: "boite-histoire-naaya" }];
        }
        
        return paths;
    } catch (error) {
        console.error("Erreur generateStaticParams:", error);
        return [{ slug: "boite-histoire-naaya" }];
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

    try {
        const db = getFirestoreForBuild();
        if (db) {
            const q = query(collection(db, "products"), where("slug", "==", slug));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const product = querySnapshot.docs[0].data();
                if (product.seo) {
                    return {
                        title: product.seo.title || product.name,
                        description: product.seo.description || product.description,
                        openGraph: {
                            title: product.seo.title || product.name,
                            description: product.seo.description || product.description,
                            images: product.seo.image ? [{ url: product.seo.image }] : [],
                        },
                        robots: {
                            index: product.seo.index !== false,
                            follow: product.seo.index !== false,
                        }
                    };
                }
            }
        }
    } catch (error) {
        console.error("Erreur generateMetadata:", error);
    }

    return {
        title: "Produit naaya",
        description: "Découvrez nos produits naaya.",
        robots: { index: false, follow: false },
    };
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
                image="https://my-naaya.com/assets/header-child.webp"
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
