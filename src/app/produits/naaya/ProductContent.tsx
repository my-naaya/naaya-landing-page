'use client';

// =============================================
// ProductContent — Composant dynamique Firestore
// =============================================
// Ce composant client récupère les données du produit
// depuis Firestore et affiche le contenu dynamique
// (prix, description, stock, caractéristiques).
// =============================================

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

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

// Correspondance entre les clés pédagogiques et les labels FR
const pedagogicalLabels: Record<string, string> = {
    mental_imagery: 'Imagination & créativité',
    cognitive_focus: 'Concentration & écoute',
    language_acquisition: 'Langage & vocabulaire',
    emotional_intelligence: 'Intelligence émotionnelle',
    digital_detox: 'Détox numérique',
};

// Correspondance entre les clés pédagogiques et les icônes Material
const pedagogicalIcons: Record<string, string> = {
    mental_imagery: 'auto_awesome',
    cognitive_focus: 'psychology',
    language_acquisition: 'record_voice_over',
    emotional_intelligence: 'favorite',
    digital_detox: 'wifi_off',
};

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

    // ── Skeleton de chargement ────────────────────
    // Affiché pendant que Firestore répond (< 1 seconde)
    if (loading) {
        return (
            <div className="bg-background-light text-naaya-green">
                {/* Hero Skeleton */}
                <section className="relative bg-naaya-cream overflow-hidden pt-12 pb-20 lg:pt-24 lg:pb-32">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
                            {/* Image skeleton */}
                            <div className="order-2 lg:order-1 w-full">
                                <div className="rounded-xl bg-gray-200 aspect-square animate-pulse" />
                            </div>
                            {/* Text skeleton */}
                            <div className="order-3 lg:order-2 space-y-6 w-full">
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

    // ── Données dynamiques extraites de Firestore ──
    const isInStock = product.stock_quantity > 0;

    // Récupérer les caractéristiques pédagogiques actives
    const activePedagogical = Object.entries(product.pedagogical_features)
        .filter(([, active]) => active)
        .map(([key]) => key);

    return (
        <div className="bg-background-light text-naaya-green transition-colors duration-300">

            {/* ════════════════════════════════════════ */}
            {/* Hero Section — Données dynamiques       */}
            {/* ════════════════════════════════════════ */}
            <section className="relative bg-naaya-cream overflow-hidden pt-12 pb-20 lg:pt-24 lg:pb-32 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col lg:grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">

                        {/* Mobile Badge */}
                        <div className="order-1 lg:hidden w-full mb-2">
                            <div className="inline-flex items-center space-x-2 text-primary font-bold text-sm uppercase tracking-wider">
                                <span className="material-icons-round text-base">eco</span>
                                <span>Éco-conçu &amp; Éthique</span>
                            </div>
                        </div>

                        {/* Image produit (dynamique : main_image) */}
                        <div className="relative order-2 lg:order-1 group w-full">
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

                        {/* Texte dynamique */}
                        <div className="order-3 lg:order-2 space-y-8 w-full mt-2 lg:mt-0">
                            <div className="space-y-4">
                                {/* Desktop Badge */}
                                <div className="hidden lg:inline-flex items-center space-x-2 text-primary font-bold text-sm uppercase tracking-wider">
                                    <span className="material-icons-round text-base">eco</span>
                                    <span>Éco-conçu &amp; Éthique</span>
                                </div>

                                {/* Titre H1 (nom du produit) */}
                                <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold font-quicksand text-naaya-green leading-tight">
                                    L&apos;aventure commence ici, <span className="text-primary">sans ondes</span> et sans écrans.
                                </h1>

                                {/* Description dynamique depuis Firestore */}
                                <p className="text-base md:text-lg text-gray-600 max-w-lg leading-relaxed">
                                    {product.description}
                                </p>
                            </div>

                            {/* Prix dynamique + Bouton (logique de stock) */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                                <div className="flex flex-col">
                                    {/* Prix depuis Firestore */}
                                    <span className="text-3xl font-bold text-naaya-green">
                                        {formatPrice(product.price)}
                                    </span>
                                    <span className="text-sm text-gray-500">Livraison offerte dès 100€</span>
                                </div>

                                {/* Bouton conditionnel selon le stock */}
                                {isInStock ? (
                                    <button className="group flex items-center justify-center gap-3 bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-lg shadow-primary/30 transition-all transform hover:-translate-y-1 cursor-pointer">
                                        Rejoindre l&apos;aventure
                                        <span className="material-icons-round group-hover:translate-x-1 transition-transform">arrow_forward</span>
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

                            {/* Trust Badges (statiques) */}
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
                <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-naaya-yellow rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none" />
                <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 bg-green-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 pointer-events-none" />
            </section>

            {/* ════════════════════════════════════════ */}
            {/* Bénéfices — Section éditoriale           */}
            {/* ════════════════════════════════════════ */}
            <section className="py-20 lg:py-28 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Titre de section */}
                    <div className="text-center mb-12 lg:mb-16">
                        <span className="inline-flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wider mb-4">
                            <span className="material-icons-round text-base">stars</span>
                            Pourquoi choisir naaya
                        </span>
                        <h2 className="text-3xl lg:text-4xl font-quicksand font-bold text-naaya-green">
                            Les bénéfices pour votre enfant
                        </h2>
                    </div>

                    {/* Grille 3 colonnes */}
                    <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
                        {/* Bénéfice 1 — Éveil de l'imaginaire */}
                        <div className="relative bg-naaya-cream/40 border border-naaya-cream rounded-2xl p-8 lg:p-10 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                                <span className="material-icons-round text-3xl">auto_awesome</span>
                            </div>
                            <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-3">
                                Éveil de l&apos;imaginaire
                            </h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                Stimule la créativité sans l&apos;addiction des écrans.
                            </p>
                        </div>

                        {/* Bénéfice 2 — Compagnon du retour au calme */}
                        <div className="relative bg-naaya-cream/40 border border-naaya-cream rounded-2xl p-8 lg:p-10 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                                <span className="material-icons-round text-3xl">bedtime</span>
                            </div>
                            <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-3">
                                Compagnon du retour au calme
                            </h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                Idéal pour le rituel du coucher ou les moments de pause.
                            </p>
                        </div>

                        {/* Bénéfice 3 — Autonomie & Simplicité */}
                        <div className="relative bg-naaya-cream/40 border border-naaya-cream rounded-2xl p-8 lg:p-10 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                            <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                                <span className="material-icons-round text-3xl">touch_app</span>
                            </div>
                            <h3 className="text-xl font-quicksand font-bold text-naaya-green mb-3">
                                Autonomie &amp; simplicité
                            </h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed">
                                Une interface pensée pour les petites mains, dès 3&nbsp;ans.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* Features dynamiques (pedagogical)       */}
            {/* ════════════════════════════════════════ */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Titre de section */}
                    <div className="text-center mb-12 lg:mb-16">
                        <h2 className="text-3xl md:text-4xl font-quicksand font-bold text-naaya-green mb-4">
                            Éteindre les écrans pour allumer l&apos;imaginaire.
                        </h2>
                        <p className="text-base md:text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                            Offrez à votre enfant une parenthèse enchantée où la concentration et l&apos;écoute redeviennent des jeux.
                        </p>
                    </div>

                    {/* Points forts pédagogiques depuis Firestore */}
                    <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
                        {activePedagogical.slice(0, 3).map((key) => (
                            <div key={key} className="bg-background-light p-8 rounded-lg group hover:shadow-lg transition-all duration-300">
                                <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-primary mb-6 shadow-sm group-hover:scale-110 transition-transform">
                                    <span className="material-icons-round text-3xl">
                                        {pedagogicalIcons[key] || 'star'}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-naaya-green mb-3">
                                    {pedagogicalLabels[key] || key}
                                </h3>
                                <p className="text-gray-600 leading-relaxed">
                                    {key === 'mental_imagery' && "Stimule l'imagination des enfants grâce à des histoires audio immersives, sans support visuel."}
                                    {key === 'cognitive_focus' && "Développe la concentration et l'écoute active, des compétences clés pour l'apprentissage."}
                                    {key === 'language_acquisition' && "Enrichit le vocabulaire et la compréhension orale à travers des contes de qualité littéraire."}
                                    {key === 'emotional_intelligence' && "Aide les enfants à comprendre et gérer leurs émotions à travers les personnages des histoires."}
                                    {key === 'digital_detox' && "Une alternative saine aux écrans, conçue pour protéger le bien-être des enfants."}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* Promesse naaya (statique)                */}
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
            {/* Engagement — Section éditoriale          */}
            {/* ════════════════════════════════════════ */}
            <section className="py-16 lg:py-20 bg-naaya-green/5">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    {/* Badge doré */}
                    <div className="inline-flex items-center gap-2 bg-naaya-yellow/30 text-naaya-green px-5 py-2 rounded-full text-sm font-bold uppercase tracking-wider mb-8">
                        <span className="material-icons-round text-base">verified</span>
                        Notre engagement
                    </div>

                    <h2 className="text-3xl lg:text-4xl font-quicksand font-bold text-naaya-green mb-6">
                        Un engagement unique
                    </h2>

                    {/* Bloc de texte éditorial */}
                    <div className="bg-white rounded-2xl p-8 lg:p-12 shadow-sm border border-naaya-cream/60 relative overflow-hidden">
                        {/* Élément décoratif */}
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-primary via-naaya-yellow to-primary rounded-full" />

                        <p className="text-base md:text-lg lg:text-xl text-naaya-green font-medium leading-relaxed pl-6">
                            naaya est la seule boîte à histoires qui allie <span className="text-primary font-bold">exigence littéraire</span> et <span className="text-primary font-bold">éco-conception française</span>.
                        </p>

                        {/* Sous-texte */}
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
            {/* Audio & Abonnement (statique)           */}
            {/* ════════════════════════════════════════ */}
            <section className="py-20 bg-background-light">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-12 gap-12">

                        {/* Audio List */}
                        <div className="lg:col-span-7 space-y-8">
                            <div className="mb-8">
                                <h2 className="text-3xl font-bold text-naaya-green mb-4">Écoutez la magie</h2>
                                <p className="text-gray-600 text-base md:text-lg leading-relaxed">Découvrez des extraits de nos contes audio exclusifs, racontés par des voix chaleureuses.</p>
                            </div>
                            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 space-y-6">
                                {/* Audio Item 1 */}
                                <div className="group cursor-pointer">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-4">
                                            <button className="w-10 h-10 rounded-full bg-primary/10 group-hover:bg-primary text-primary group-hover:text-white flex items-center justify-center transition-colors">
                                                <span className="material-icons-round">play_arrow</span>
                                            </button>
                                            <div>
                                                <h4 className="font-bold text-naaya-green">Le voyage de Plume</h4>
                                                <span className="text-xs text-gray-500 uppercase tracking-wide">Aventure</span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-gray-500">02:45</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-1/3 rounded-full" />
                                    </div>
                                </div>
                                {/* Audio Item 2 */}
                                <div className="group cursor-pointer">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-4">
                                            <button className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors">
                                                <span className="material-icons-round">play_arrow</span>
                                            </button>
                                            <div>
                                                <h4 className="font-bold text-naaya-green">La forêt enchantée</h4>
                                                <span className="text-xs text-gray-500 uppercase tracking-wide">Conte</span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-gray-500">03:12</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-0 group-hover:w-1/4 transition-all duration-700 rounded-full" />
                                    </div>
                                </div>
                                {/* Audio Item 3 */}
                                <div className="group cursor-pointer">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-4">
                                            <button className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-colors">
                                                <span className="material-icons-round">play_arrow</span>
                                            </button>
                                            <div>
                                                <h4 className="font-bold text-naaya-green">Douce nuit</h4>
                                                <span className="text-xs text-gray-500 uppercase tracking-wide">Sommeil</span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-medium text-gray-500">05:00</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-0 group-hover:w-1/6 transition-all duration-700 rounded-full" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Subscription Card */}
                        <div className="lg:col-span-5">
                            <div className="h-full bg-naaya-yellow rounded-lg p-8 relative overflow-hidden flex flex-col justify-center">
                                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-30 rounded-full" />
                                <div className="relative z-10">
                                    <div className="w-12 h-12 bg-naaya-green rounded-full flex items-center justify-center text-naaya-yellow mb-6">
                                        <span className="material-icons-round">star</span>
                                    </div>
                                    <h3 className="text-2xl font-bold text-naaya-green mb-3">Abonnement découverte</h3>
                                    <p className="text-naaya-green/80 mb-8 leading-relaxed">
                                        Recevez de nouvelles histoires chaque mois directement sur votre compte naaya. Renouvelez l&apos;imaginaire à l&apos;infini.
                                    </p>
                                    <div className="bg-white/40 backdrop-blur-sm rounded-xl p-4 mb-6 border border-white/20">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-naaya-green font-medium">Prix mensuel</span>
                                            <span className="text-naaya-green font-bold">9,90€ / mois</span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm text-naaya-green/70">
                                            <span>Sans engagement</span>
                                            <span className="material-icons-round text-base">check</span>
                                        </div>
                                    </div>
                                    <button className="w-full bg-naaya-green hover:bg-naaya-green/90 text-white font-semibold py-4 rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer">
                                        En savoir plus
                                        <span className="material-icons-round text-sm">arrow_forward</span>
                                    </button>
                                </div>
                            </div>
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

        </div>
    );
}
