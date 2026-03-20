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
import { getFirestore, collection, getDocs } from "firebase/firestore";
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
    // Réutilise l'app existante ou en crée une nouvelle
    const app =
        getApps().length === 0
            ? initializeApp(firebaseConfig)
            : getApps()[0];
    return getFirestore(app);
}

// ──────────────────────────────────────────────
// generateStaticParams() — OBLIGATOIRE avec output: "export"
// Lit tous les slugs depuis Firestore au moment du build
// et retourne la liste des pages à pré-générer.
// ──────────────────────────────────────────────
export async function generateStaticParams() {
    try {
        const db = getFirestoreForBuild();
        const productsSnap = await getDocs(collection(db, "products"));

        return productsSnap.docs.map((doc) => ({
            // Utilise le champ "slug" du document, ou l'ID comme fallback
            slug: doc.data().slug || doc.id,
        }));
    } catch (error) {
        console.error("generateStaticParams — impossible de lire Firestore :", error);
        // En cas d'erreur, on pré-génère au moins la page "naaya"
        // pour éviter un build cassé
        return [{ slug: "naaya" }];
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

    // Mapping slug → metadata (évite un appel Firestore supplémentaire)
    const metaBySlug: Record<string, Metadata> = {
        naaya: {
            title: "Boîte à histoires naaya - Boutique",
            description:
                "Conteuse audio sans écran et éco-conçue pour enfants de 3 à 10 ans. Fabriquée en France.",
            robots: { index: false, follow: false },
        },
    };

    return (
        metaBySlug[slug] ?? {
            title: "Produit naaya",
            description: "Découvrez nos produits naaya.",
            robots: { index: false, follow: false },
        }
    );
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
