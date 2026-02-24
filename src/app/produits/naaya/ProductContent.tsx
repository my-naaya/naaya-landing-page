'use client';

// =============================================
// ProductContent — Page de vente haute conversion
// =============================================
// Ce composant client récupère les données du produit
// depuis Firestore et affiche une page de vente optimisée
// pour la conversion : Hero, Audio, Bénéfices, Tutoriel,
// Promesse, Engagement, Abonnement + bouton sticky mobile.
// =============================================

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useCart } from '@/contexts/CartContext';

// Type simplifié pour les données produit Firestore
interface ProductData {
    slug: string;
    name: string;
    price: number;
    stock_quantity: number;
    description: string;
    category: string;
    main_image: string;
    gallery: string[];
    pedagogical_features: Record<string, boolean>;
    characteristics: Record<string, string>;
}

// Formater le prix en euros (ex: 69.99 → "69,99€")
function formatPrice(price: number): string {
    return price.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }) + '€';
}

export default function ProductContent() {
    // État du produit (null = pas encore chargé)
    const [product, setProduct] = useState<ProductData | null>(null);
    // État de chargement
    const [loading, setLoading] = useState(true);
    // Feedback visuel après ajout au panier
    const [addedToCart, setAddedToCart] = useState(false);
    // Hook du panier global
    const { addItem } = useCart();

    // Récupérer le produit depuis Firestore au chargement
    useEffect(() => {
        async function fetchProduct() {
            try {
                const docRef = doc(db, 'products', 'boite-histoire-naaya');
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setProduct(docSnap.data() as ProductData);
                } else {
                    console.error('Produit introuvable dans Firestore');
                }
            } catch (error) {
                console.error('Erreur Firestore :', error);
            } finally {
                setLoading(false);
            }
        }

        fetchProduct();
    }, []);

    // Fonction d'ajout au panier avec feedback visuel
    function handleAddToCart() {
        if (!product) return;
        addItem({
            id: product.slug || 'boite-histoire-naaya',
            name: product.name || 'Boîte à histoires naaya',
            price: product.price,
            image: product.main_image,
            quantity: 1,
        });
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
    }

    // ── Skeleton de chargement ────────────────────
    if (loading) {
        return (
            <div className="bg-background-light text-naaya-green">
                <section className="relative bg-naaya-cream overflow-hidden pt-12 pb-20 lg:pt-24 lg:pb-32">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
                            <div className="w-full">
                                <div className="rounded-xl bg-gray-200 aspect-square animate-pulse" />
                            </div>
                            <div className="space-y-6 w-full">
                                <div className="h-4 w-40 bg-gray-200 rounded animate-pulse" />
                                <div className="h-12 w-full bg-gray-200 rounded animate-pulse" />
                                <div className="h-6 w-3/4 bg-gray-200 rounded animate-pulse" />
                                <div className="h-10 w-32 bg-gray-200 rounded-full animate-pulse" />
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    // Si le produit n'a pas été trouvé
    if (!product) {
        return (
            <div className="bg-background-light text-naaya-green min-h-[50vh] flex items-center justify-center">
                <div className="text-center space-y-4">
                    <span className="material-icons-round text-6xl text-gray-300">inventory_2</span>
                    <p className="text-xl text-gray-500">Produit temporairement indisponible</p>
                </div>
            </div>
        );
    }

    // ── Données dynamiques ──
    const isInStock = product.stock_quantity > 0;

    return (
        <div className="bg-background-light text-naaya-green transition-colors duration-300">

            {/* ════════════════════════════════════════ */}
            {/* 1. HERO — Image + Titre + Prix + CTA    */}
            {/* ════════════════════════════════════════ */}
            <section className="relative bg-naaya-cream overflow-hidden pt-12 pb-20 lg:pt-24 lg:pb-32 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">

                        {/* Image produit — priorité haute */}
                        <div className="relative order-1 group w-full">
                            <div className="absolute inset-0 bg-primary/10 rounded-xl transform rotate-3 scale-95 transition-transform group-hover:rotate-1" />
                            <div className="relative rounded-xl overflow-hidden shadow-xl aspect-square bg-white">
                                <img
                                    alt={product.name}
                                    className="w-full h-full object-cover transform transition duration-700 hover:scale-105"
                                    src={product.main_image}
                                />
                                <div className="absolute top-6 left-6 bg-white/90 backdrop-blur text-xs font-bold uppercase tracking-wide text-naaya-green py-2 px-4 rounded-full shadow-sm flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                                    Fabriqué en France
                                </div>
                            </div>
                        </div>

                        {/* Texte + Prix + CTA */}
                        <div className="order-2 space-y-8 w-full mt-2 lg:mt-0">
                            <div className="space-y-4">
                                {/* Badge éco */}
                                <div className="inline-flex items-center space-x-2 text-primary font-bold text-sm uppercase tracking-wider">
                                    <span className="material-icons-round text-base">eco</span>
                                    <span>Éco-conçu &amp; éthique</span>
                                </div>

                                {/* Titre H1 principal */}
                                <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold font-quicksand text-naaya-green leading-tight">
                                    La boîte à histoires qui fait grandir l&apos;imaginaire.
                                </h1>

                                {/* Description dynamique */}
                                <p className="text-base md:text-lg text-gray-600 max-w-lg leading-relaxed">
                                    {product.description}
                                </p>
                            </div>

                            {/* Prix + Bouton ajouter au panier */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                                <div className="flex flex-col">
                                    <span className="text-3xl font-bold text-naaya-green">
                                        {formatPrice(product.price)}
                                    </span>
                                    <span className="text-sm text-gray-500">Livraison offerte dès 100€</span>
                                </div>

                                {/* Bouton conditionnel selon le stock */}
                                {isInStock ? (
                                    <button
                                        onClick={handleAddToCart}
                                        className={`group flex items-center justify-center gap-3 px-8 py-4 rounded-full text-lg font-semibold shadow-sm transition-all transform hover:-translate-y-1 cursor-pointer ${addedToCart
                                            ? 'bg-green-500 text-white shadow-green-500/30'
                                            : 'bg-naaya-green hover:brightness-110 text-naaya-cream'
                                            }`}
                                    >
                                        {addedToCart ? (
                                            <>
                                                <span className="material-icons-round">check</span>
                                                Ajouté !
                                            </>
                                        ) : (
                                            <>
                                                <span className="material-icons-round">shopping_cart</span>
                                                Ajouter au panier
                                                <span className="material-icons-round group-hover:translate-x-1 transition-transform">arrow_forward</span>
                                            </>
                                        )}
                                    </button>
                                ) : (
                                    <button
                                        disabled
                                        className="flex items-center justify-center gap-3 bg-gray-300 text-gray-500 px-8 py-4 rounded-full text-lg font-semibold cursor-not-allowed"
                                    >
                                        Rupture de stock
                                        <span className="material-icons-round">block</span>
                                    </button>
                                )}
                            </div>

                            {/* Badge Klarna — visible si prix ≥ 35 € */}
                            {product.price >= 35 && (
                                <div className="flex items-center gap-3 mt-4 px-4 py-3 rounded-xl border border-[#FFB3C7]/40 bg-[#FFB3C7]/5">
                                    {/* Pastille logo Klarna (rose) */}
                                    <div className="flex-shrink-0 bg-[#FFB3C7] text-white text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-md">
                                        Klarna
                                    </div>
                                    {/* Texte — taille 14px, casse correcte */}
                                    <span className="text-sm text-naaya-green/70 leading-snug">
                                        Payez en 3 fois sans frais avec Klarna.
                                    </span>
                                </div>
                            )}

                            {/* Trust badges */}
                            <div className="pt-8 border-t border-gray-200/50 grid grid-cols-2 gap-6 text-sm text-naaya-green">
                                <div className="flex items-center gap-3">
                                    <span className="material-icons-round text-2xl opacity-80">wifi_off</span>
                                    <span className="font-semibold leading-tight">100% sans ondes<br />et sans écran</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="material-icons-round text-2xl opacity-80">flag</span>
                                    <span className="font-semibold leading-tight">Conçu et assemblé<br />en France</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="material-icons-round text-2xl opacity-80">menu_book</span>
                                    <span className="font-semibold leading-tight">Contenu pédagogique<br />original</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="material-icons-round text-2xl opacity-80">local_shipping</span>
                                    <span className="font-semibold leading-tight">Livraison<br />éco-responsable</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
                {/* Éléments décoratifs */}
                <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-naaya-yellow rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none" />
                <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 bg-green-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none" />
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 2. AUDIO — Écoutez la magie naaya       */}
            {/* ════════════════════════════════════════ */}
            <section className="py-20 lg:py-28 bg-white">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Titre de section */}
                    <div className="text-center mb-12 lg:mb-16">
                        <span className="inline-flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider mb-4">
                            <span className="material-icons-round text-base">headphones</span>
                            Découvrez nos histoires
                        </span>
                        <h2 className="text-3xl md:text-4xl font-quicksand font-bold text-naaya-green">
                            Écoutez la magie naaya
                        </h2>
                    </div>

                    {/* 3 déclencheurs audio */}
                    <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
                        {/* Audio 1 — La forêt enchantée */}
                        <div className="bg-naaya-cream/40 border border-naaya-cream rounded-2xl p-6 lg:p-8 group hover:shadow-lg transition-all duration-300">
                            <div className="flex items-center gap-4 mb-4">
                                <button className="w-12 h-12 rounded-full bg-primary/10 group-hover:bg-primary text-primary group-hover:text-white flex items-center justify-center transition-all duration-300 shrink-0 cursor-pointer">
                                    <span className="material-icons-round text-2xl">play_arrow</span>
                                </button>
                                <div>
                                    <h3 className="font-quicksand font-bold text-naaya-green md:whitespace-nowrap">La forêt enchantée</h3>
                                    <span className="text-xs text-gray-500 uppercase tracking-wide">Conte · 3:12</span>
                                </div>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-primary w-0 group-hover:w-2/3 transition-all duration-1000 rounded-full" />
                            </div>
                        </div>

                        {/* Audio 2 — Le voyage interstellaire */}
                        <div className="bg-naaya-cream/40 border border-naaya-cream rounded-2xl p-6 lg:p-8 group hover:shadow-lg transition-all duration-300">
                            <div className="flex items-center gap-4 mb-4">
                                <button className="w-12 h-12 rounded-full bg-primary/10 group-hover:bg-primary text-primary group-hover:text-white flex items-center justify-center transition-all duration-300 shrink-0 cursor-pointer">
                                    <span className="material-icons-round text-2xl">play_arrow</span>
                                </button>
                                <div>
                                    <h3 className="font-quicksand font-bold text-naaya-green md:whitespace-nowrap">Le voyage interstellaire</h3>
                                    <span className="text-xs text-gray-500 uppercase tracking-wide">Aventure · 4:05</span>
                                </div>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-primary w-0 group-hover:w-1/2 transition-all duration-1000 rounded-full" />
                            </div>
                        </div>

                        {/* Audio 3 — Les secrets de l'océan */}
                        <div className="bg-naaya-cream/40 border border-naaya-cream rounded-2xl p-6 lg:p-8 group hover:shadow-lg transition-all duration-300">
                            <div className="flex items-center gap-4 mb-4">
                                <button className="w-12 h-12 rounded-full bg-primary/10 group-hover:bg-primary text-primary group-hover:text-white flex items-center justify-center transition-all duration-300 shrink-0 cursor-pointer">
                                    <span className="material-icons-round text-2xl">play_arrow</span>
                                </button>
                                <div>
                                    <h3 className="font-quicksand font-bold text-naaya-green md:whitespace-nowrap">Les secrets de l&apos;océan</h3>
                                    <span className="text-xs text-gray-500 uppercase tracking-wide">Découverte · 5:00</span>
                                </div>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-primary w-0 group-hover:w-1/3 transition-all duration-1000 rounded-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 3. BÉNÉFICES — 3 colonnes épurées        */}
            {/* ════════════════════════════════════════ */}
            <section className="py-20 lg:py-28 bg-background-light">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12 lg:mb-16">
                        <h2 className="text-3xl md:text-4xl font-quicksand font-bold text-naaya-green">
                            Pourquoi choisir naaya ?
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
                        {/* Bénéfice 1 — Zéro écran, zéro onde */}
                        <div className="bg-white rounded-2xl p-8 lg:p-10 text-center group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                                <span className="material-icons-round text-3xl">wifi_off</span>
                            </div>
                            <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-3">
                                Zéro écran, zéro onde
                            </h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                Pour un sommeil préservé et une santé protégée.
                            </p>
                        </div>

                        {/* Bénéfice 2 — Développement de l'écoute */}
                        <div className="bg-white rounded-2xl p-8 lg:p-10 text-center group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                                <span className="material-icons-round text-3xl">psychology</span>
                            </div>
                            <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-3">
                                Développement de l&apos;écoute
                            </h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                Stimule la concentration et la mémoire auditive.
                            </p>
                        </div>

                        {/* Bénéfice 3 — Engagement responsable */}
                        <div className="bg-white rounded-2xl p-8 lg:p-10 text-center group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                                <span className="material-icons-round text-3xl">eco</span>
                            </div>
                            <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-3">
                                Engagement responsable
                            </h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                Fabrication française et matériaux durables.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 4. TUTORIEL — Trois étapes pour s'évader */}
            {/* ════════════════════════════════════════ */}
            <section className="py-20 lg:py-28 bg-white">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12 lg:mb-16">
                        <h2 className="text-3xl md:text-4xl font-quicksand font-bold text-naaya-green">
                            Trois étapes pour s&apos;évader
                        </h2>
                    </div>

                    {/* Ligne visuelle 3 étapes */}
                    <div className="grid md:grid-cols-3 gap-0 relative">
                        {/* Ligne de connexion (visible uniquement sur desktop) */}
                        <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-primary/20 via-primary to-primary/20" />

                        {/* Étape 1 — Choisissez */}
                        <div className="relative flex flex-col items-center text-center p-6 lg:p-8">
                            <div className="w-24 h-24 bg-naaya-cream rounded-full flex items-center justify-center mb-6 relative z-10 shadow-sm">
                                <span className="material-icons-round text-4xl text-primary">touch_app</span>
                            </div>
                            <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-4">
                                1
                            </div>
                            <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-2">
                                Choisissez
                            </h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                Sélectionnez les histoires qui plairont à votre enfant.
                            </p>
                        </div>

                        {/* Étape 2 — Combinez */}
                        <div className="relative flex flex-col items-center text-center p-6 lg:p-8">
                            <div className="w-24 h-24 bg-naaya-cream rounded-full flex items-center justify-center mb-6 relative z-10 shadow-sm">
                                <span className="material-icons-round text-4xl text-primary">library_add</span>
                            </div>
                            <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-4">
                                2
                            </div>
                            <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-2">
                                Combinez
                            </h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                Composez une bibliothèque audio sur mesure.
                            </p>
                        </div>

                        {/* Étape 3 — Écoutez */}
                        <div className="relative flex flex-col items-center text-center p-6 lg:p-8">
                            <div className="w-24 h-24 bg-naaya-cream rounded-full flex items-center justify-center mb-6 relative z-10 shadow-sm">
                                <span className="material-icons-round text-4xl text-primary">headphones</span>
                            </div>
                            <div className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mb-4">
                                3
                            </div>
                            <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-2">
                                Écoutez
                            </h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                Laissez la magie opérer, sans écran et sans onde.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 5. PROMESSE NAAYA                       */}
            {/* ════════════════════════════════════════ */}
            <section className="py-16 bg-naaya-cream/30 border-y border-naaya-cream/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-naaya-cream rounded-lg lg:rounded-xl p-8 lg:p-12 shadow-sm relative overflow-hidden text-center">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-naaya-yellow/30 rounded-full blur-3xl pointer-events-none" />
                        <div className="relative z-10 max-w-4xl mx-auto">
                            <h2 className="text-3xl lg:text-4xl font-quicksand font-bold text-naaya-green mb-8 lg:mb-12">
                                La promesse naaya
                            </h2>
                            <div className="grid md:grid-cols-3 gap-8 lg:gap-12 text-left md:text-center">
                                <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm text-primary">
                                        <span className="material-icons-round text-3xl">psychology</span>
                                    </div>
                                    <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-2">Éducation positive</h3>
                                    <p className="text-naaya-green/80 text-base md:text-lg leading-relaxed">
                                        Nous accompagnons l&apos;éveil de l&apos;enfant avec douceur, en stimulant son autonomie et sa confiance, loin des écrans.
                                    </p>
                                </div>
                                <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm text-primary">
                                        <span className="material-icons-round text-3xl">recycling</span>
                                    </div>
                                    <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-2">Écologie</h3>
                                    <p className="text-naaya-green/80 text-base md:text-lg leading-relaxed">
                                        Un engagement sans compromis : matériaux bio-sourcés, zéro plastique vierge, et une conception 100% saine sans ondes.
                                    </p>
                                </div>
                                <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm text-primary">
                                        <span className="material-icons-round text-3xl">handshake</span>
                                    </div>
                                    <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-2">Héritage durable</h3>
                                    <p className="text-naaya-green/80 text-base md:text-lg leading-relaxed">
                                        Fabriqué en France avec amour, naaya est un objet précieux conçu pour durer, se réparer et se transmettre.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-10 pt-8 border-t border-naaya-green/10">
                                <p className="font-quicksand italic text-naaya-green text-base md:text-lg leading-relaxed">
                                    &quot;Parce que l&apos;avenir de nos enfants s&apos;écrit aujourd&apos;hui, dans le respect de leur rythme et de leur planète.&quot;
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 6. ENGAGEMENT                           */}
            {/* ════════════════════════════════════════ */}
            <section className="py-16 lg:py-20 bg-naaya-green/5">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="inline-flex items-center gap-2 bg-naaya-yellow/30 text-naaya-green px-5 py-2 rounded-full text-sm font-bold uppercase tracking-wider mb-8">
                        <span className="material-icons-round text-base">verified</span>
                        Notre engagement
                    </div>

                    <h2 className="text-3xl lg:text-4xl font-quicksand font-bold text-naaya-green mb-6">
                        Un engagement unique
                    </h2>

                    <div className="bg-white rounded-2xl p-8 lg:p-12 shadow-sm border border-naaya-cream/60 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-primary via-naaya-yellow to-primary rounded-full" />
                        <p className="text-base md:text-lg lg:text-xl text-naaya-green font-medium leading-relaxed pl-6">
                            naaya est la seule boîte à histoires qui allie <span className="text-primary font-bold">exigence littéraire</span> et <span className="text-primary font-bold">éco-conception française</span>.
                        </p>
                        <div className="mt-6 pt-6 border-t border-naaya-cream/60 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-naaya-green/70 pl-6">
                            <div className="flex items-center gap-2">
                                <span className="material-icons-round text-lg text-primary">eco</span>
                                <span>Matériaux bio-sourcés</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="material-icons-round text-lg text-primary">flag</span>
                                <span>Conçu en France</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="material-icons-round text-lg text-primary">auto_stories</span>
                                <span>Contenu original</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* 7. ABONNEMENT                           */}
            {/* ════════════════════════════════════════ */}
            <section className="py-20 bg-background-light">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-naaya-yellow rounded-2xl p-8 lg:p-12 relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-30 rounded-full" />
                        <div className="absolute bottom-0 left-0 -ml-4 -mb-4 w-24 h-24 bg-white opacity-20 rounded-full" />
                        <div className="relative z-10 text-center">
                            <div className="w-14 h-14 mx-auto bg-naaya-green rounded-full flex items-center justify-center text-naaya-yellow mb-6">
                                <span className="material-icons-round text-2xl">star</span>
                            </div>
                            <h3 className="text-2xl lg:text-3xl font-quicksand font-bold text-naaya-green mb-3">
                                Abonnement découverte
                            </h3>
                            <p className="text-naaya-green/80 mb-8 leading-relaxed max-w-lg mx-auto text-base md:text-lg">
                                Recevez de nouvelles histoires chaque mois directement sur votre compte naaya. Renouvelez l&apos;imaginaire à l&apos;infini.
                            </p>
                            <div className="bg-white/40 backdrop-blur-sm rounded-xl p-4 mb-6 border border-white/20 max-w-sm mx-auto">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-naaya-green font-medium">Prix mensuel</span>
                                    <span className="text-naaya-green font-bold">à partir de 10,99€ / mois</span>
                                </div>
                                <div className="flex justify-between items-center text-sm text-naaya-green/70">
                                    <span>Sans engagement</span>
                                    <span className="material-icons-round text-base">check</span>
                                </div>
                            </div>
                            <button className="bg-naaya-green hover:bg-naaya-green/90 text-white font-semibold py-4 px-10 rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer mx-auto">
                                En savoir plus
                                <span className="material-icons-round text-sm">arrow_forward</span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Image de fin */}
            <section className="h-64 md:h-80 w-full relative overflow-hidden">
                <img
                    alt="Child reading book in soft warm light atmosphere"
                    className="w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuA5jgZZ3MYwvY2ow86DruMOTotfA4jyDREQsam22oXomsq19sDUD9lrVDdPQa9PAwM0XAsCZovpm3X-RW3DdpcT4paYeUhCGlqT8C3FRu7dHpOS-kYtFl3VcndKSFCXpkvHLJrh2vFfm7iWq9ELFr_d_-G5lIqXfAvIX9zfBYZH1iUEwwcKuIoNNIF1spgAjArAxj6O685J_kJF_LplZXM8jhvG6pG3WbGs8tFx5slfoMfS-xvalu7qVLY8AulF09-ev9uQxUgRZoyo"
                />
                <div className="absolute inset-0 bg-primary/20 mix-blend-multiply" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <h2 className="text-3xl md:text-5xl font-bold text-white text-center px-4 drop-shadow-md">
                        Cultivez leur imagination
                    </h2>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* BOUTON STICKY MOBILE — Ajouter au panier */}
            {/* ════════════════════════════════════════ */}
            {isInStock && (
                <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-col">
                            <span className="text-lg font-bold text-naaya-green">{formatPrice(product.price)}</span>
                            <span className="text-xs text-gray-500">Livraison offerte dès 100€</span>
                        </div>
                        <button
                            onClick={handleAddToCart}
                            className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm shadow-sm transition-all cursor-pointer ${addedToCart
                                ? 'bg-green-500 text-white'
                                : 'bg-naaya-green text-naaya-cream hover:brightness-110'
                                }`}
                        >
                            <span className="material-icons-round text-lg">
                                {addedToCart ? 'check' : 'shopping_cart'}
                            </span>
                            {addedToCart ? 'Ajouté !' : 'Ajouter au panier'}
                        </button>
                    </div>
                    {/* Badge Klarna mobile — visible si prix ≥ 35 € */}
                    {product.price >= 35 && (
                        <p className="text-center text-[12px] text-[#D1477A] mt-1.5 font-medium">
                            Payez en 3 fois sans frais avec Klarna.
                        </p>
                    )}
                </div>
            )}

            {/* Spacer pour le bouton sticky mobile (évite que le contenu soit caché) */}
            <div className="lg:hidden h-20" />

        </div>
    );
}
