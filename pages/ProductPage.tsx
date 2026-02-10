import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { products } from '../data/products';
import { IconSparkles, IconCheck, IconShield, IconTruck, IconHeart, IconStar } from '../components/Icons';
import AudioPlayer from '../components/AudioPlayer';

const ProductPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const product = products.find(p => p.slug === slug);
    const [selectedImage, setSelectedImage] = useState(0);
    const [isStickyVisible, setIsStickyVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY;
            const heroSectionHeight = 600; // Hauteur approx du hero
            setIsStickyVisible(scrollPosition > heroSectionHeight);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    if (!product) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center bg-naaya-cream p-4">
                <h2 className="text-3xl font-bold text-naaya-dark mb-4">Oups ! Produit introuvable</h2>
                <p className="text-naaya-dark/60 mb-8">Il semblerait que cet objet magique se soit envolé.</p>
                <Link
                    to="/boutique"
                    className="bg-naaya-terracotta text-white px-6 py-3 rounded-full font-bold hover:bg-naaya-dark transition-colors"
                >
                    Retour à la boutique
                </Link>
            </div>
        );
    }



    const averageRating = 4.8;
    const totalReviews = 247;

    return (
        <div className="bg-naaya-cream min-h-screen">
            {/* Breadcrumb */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 pt-8 pb-4">
                <div className="text-sm text-naaya-dark/50">
                    <Link to="/" className="hover:text-naaya-terracotta">Accueil</Link>
                    <span className="mx-2">/</span>
                    <Link to="/boutique" className="hover:text-naaya-terracotta">Boutique</Link>
                    <span className="mx-2">/</span>
                    <span className="text-naaya-dark font-medium">{product.name}</span>
                </div>
            </div>

            {/* ========================================
          SECTION 1: ABOVE THE FOLD OPTIMISÉ
          LAYOUT VERROUILLÉ : 2 colonnes (Visuel + Info)
          Ne pas modifier cette structure sans validation explicite.
          Biais: Preuve sociale, Autorité, Rareté
      ======================================== */}
            <section className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-12">

                {/* 
                   MOBILE ONLY HEADER 
                   (Titre + Avis placés AVANT l'image sur mobile pour meilleure hiérarchie)
                */}
                <div className="md:hidden mb-6 space-y-3">
                    {/* Badge autorité */}
                    <div>
                        <span className="inline-block bg-naaya-green/10 text-naaya-green text-xs font-bold px-3 py-1.5 rounded-full">
                            ⭐ Recommandé par 12 847 parents
                        </span>
                    </div>

                    {/* Titre */}
                    <h1 className="text-3xl font-bold text-naaya-dark font-heading leading-tight">
                        {product.name}
                    </h1>

                    {/* Preuve sociale */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                                <IconStar key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                            ))}
                        </div>
                        <span className="text-naaya-dark font-semibold text-sm">{averageRating}/5</span>
                        <span className="text-naaya-dark/50">•</span>
                        <span className="text-naaya-dark/60 text-sm">{totalReviews} avis vérifiés</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-start">

                    {/* Image Gallery */}
                    <div className="space-y-6">
                        {/* Main Image - Alignement bord-à-bord avec la grille */}
                        <div className="relative group aspect-square bg-white rounded-[2.5rem] md:rounded-[3rem] shadow-xl shadow-naaya-dark/5 ring-1 ring-naaya-dark/5 overflow-hidden">
                            {/* Decorative background blob */}
                            <div className="absolute inset-0 bg-naaya-terracotta/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2 scale-75 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

                            <img
                                src={product.images[selectedImage]}
                                alt={product.name}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />

                            {product.isNew && (
                                <div className="absolute top-6 left-6 z-20 bg-naaya-terracotta text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg ring-2 ring-white/20 backdrop-blur-sm">
                                    ✨ Nouveauté
                                </div>
                            )}
                        </div>

                        {/* Thumbnails - Alignés sur le bord gauche de l'image du dessus */}
                        {product.images.length > 1 && (
                            <div className="flex flex-wrap gap-3 md:gap-4">
                                {product.images.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={`w-20 h-20 md:w-28 md:h-28 rounded-2xl overflow-hidden transition-all duration-300 border-2 ${idx === selectedImage
                                            ? 'border-naaya-terracotta shadow-lg scale-95 opacity-100'
                                            : 'border-transparent opacity-60 hover:opacity-100 hover:scale-105 hover:border-naaya-terracotta/30 shadow-sm'
                                            }`}
                                    >
                                        <img src={img} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Mobile Only: Petite réassurance sous l'image */}
                        <div className="flex md:hidden items-center justify-center gap-6 text-xs text-naaya-dark/60 mt-4 border-t border-naaya-dark/5 pt-4">
                            <span className="flex items-center gap-1.5"><IconShield className="w-4 h-4 text-naaya-green" /> Garantie 2 ans</span>
                            <span className="flex items-center gap-1.5"><IconTruck className="w-4 h-4 text-naaya-terracotta" /> Livraison offerte</span>
                        </div>
                    </div>

                    {/* Product Info - Above the Fold (Sticky on Desktop) */}
                    <div className="flex flex-col md:sticky md:top-32 self-start">
                        {/* DESKTOP ONLY HEADER */}
                        <div className="hidden md:block">
                            {/* Badge autorité */}
                            <div className="mb-4">
                                <span className="inline-flex items-center gap-1.5 bg-naaya-green/10 text-naaya-green text-xs font-bold px-3 py-1.5 rounded-full shadow-sm ring-1 ring-naaya-green/20">
                                    <IconStar className="w-3 h-3 fill-current" /> Recommandé par 12 847 parents
                                </span>
                            </div>

                            {/* Titre émotionnel */}
                            <h1 className="text-3xl lg:text-5xl font-bold text-naaya-dark font-heading mb-4 leading-[1.1] tracking-tight text-balance">
                                {product.name}
                            </h1>

                            {/* Preuve sociale: Reviews */}
                            <div className="flex items-center gap-4 mb-8">
                                <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-md shadow-sm border border-naaya-dark/5">
                                    {[...Array(5)].map((_, i) => (
                                        <IconStar key={i} className="w-5 h-5 text-yellow-500 fill-current" />
                                    ))}
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-naaya-dark font-bold text-lg">{averageRating}</span>
                                    <span className="text-naaya-dark/40 text-sm">/5</span>
                                </div>
                                <span className="w-1 h-1 bg-naaya-dark/30 rounded-full"></span>
                                <a href="#avis" className="text-naaya-dark/60 text-sm hover:text-naaya-terracotta underline decoration-naaya-dark/20 underline-offset-4 transition-colors">
                                    Voir les {totalReviews} avis vérifiés
                                </a>
                            </div>
                        </div>

                        {/* PLAYER AUDIO (Mis en avant style 'Card') */}
                        <div className="mb-8 transform hover:scale-[1.02] transition-transform duration-300 shadow-xl shadow-naaya-sage/10 rounded-2xl overflow-hidden ring-1 ring-naaya-dark/5">
                            <AudioPlayer
                                src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
                                title="Écouter un extrait de conte (1:30)"
                                durationSeconds={90}
                            />
                        </div>

                        {/* Prix & Stock */}
                        <div className="mb-8 p-6 bg-white rounded-2xl shadow-sm border border-naaya-dark/5">
                            <div className="flex items-end gap-3 mb-2">
                                <span className="text-4xl lg:text-5xl font-bold text-naaya-dark tracking-tight">{product.price.toFixed(2)} €</span>
                                <div className="flex flex-col mb-1">
                                    <span className="text-xs text-naaya-green font-bold bg-naaya-green/10 px-2 py-0.5 rounded-full self-start mb-0.5">Dispo en stock</span>
                                    <span className="text-sm text-naaya-dark/50 line-through decoration-naaya-terracotta/50">99.00 €</span>
                                </div>
                            </div>
                            <p className="text-sm text-naaya-dark/60 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                Expédié sous 24h • Livraison offerte
                            </p>
                        </div>

                        {/* Bénéfice principal (Cadrage Premium) */}
                        <div className="bg-gradient-to-r from-naaya-sage/20 to-transparent border-l-4 border-naaya-sage px-6 py-5 mb-8 rounded-r-2xl">
                            <p className="text-lg font-bold text-naaya-dark mb-1">
                                ✨ Éveillez son imaginaire sans écran
                            </p>
                            <p className="text-naaya-dark/70 leading-relaxed">
                                Plus de 20 histoires captivantes pour développer l'écoute, le vocabulaire et la curiosité culturelle <span className="font-semibold text-naaya-terracotta">dès 3 ans</span>.
                            </p>
                        </div>

                        {/* CTA Principal */}
                        <button
                            id="main-cta"
                            className="group relative w-full bg-naaya-terracotta text-white px-10 py-6 md:py-7 rounded-2xl font-bold text-xl shadow-[0_4px_14px_0_rgba(233,78,22,0.39)] hover:shadow-[0_8px_30px_rgba(233,78,22,0.35)] hover:bg-naaya-terracotta-light transition-all duration-500 transform hover:-translate-y-1.5 flex items-center justify-center gap-4 mb-8 font-heading overflow-hidden disabled:opacity-70 disabled:cursor-wait"
                            onClick={async () => {
                                try {
                                    const button = document.activeElement as HTMLButtonElement;
                                    button.disabled = true;
                                    button.innerText = "Chargement du paiement...";

                                    const apiUrl = import.meta.env.VITE_API_URL || '/api';
                                    const response = await fetch(`${apiUrl}/create-checkout-session.php`, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ productSlug: product.slug })
                                    });

                                    const result = await response.json();
                                    if (result.success && result.url) {
                                        window.location.href = result.url;
                                    } else {
                                        alert("Erreur : " + (result.message || "Impossible de lancer le paiement."));
                                        button.disabled = false;
                                        button.innerText = "Je commande ma Boîte à Histoires";
                                    }
                                } catch (error) {
                                    alert("Une erreur technique est survenue. Veuillez réessayer.");
                                    const button = document.activeElement as HTMLButtonElement;
                                    if (button) {
                                        button.disabled = false;
                                        button.innerText = "Je commande ma Boîte à Histoires";
                                    }
                                }
                            }}
                        >
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
                            <IconSparkles className="w-6 h-6 animate-pulse-slow" />
                            <span>Ajouter au panier</span>
                        </button>

                        {/* Micro-copy réassurance immédiate (Aligné sur une ligne) */}
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-2 text-center md:text-left text-[11px] lg:text-xs text-naaya-dark/60 border-t border-naaya-dark/5 pt-8">
                            <div className="flex items-center gap-2 group cursor-help">
                                <div className="p-1.5 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                                    <IconCheck className="w-3.5 h-3.5 text-naaya-green" />
                                </div>
                                <span className="font-medium whitespace-nowrap">Retour gratuit 30 jours</span>
                            </div>
                            <div className="hidden md:block w-px h-4 bg-naaya-dark/10"></div>
                            <div className="flex items-center gap-2 group cursor-help">
                                <div className="p-1.5 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                                    <IconShield className="w-3.5 h-3.5 text-naaya-sage" />
                                </div>
                                <span className="font-medium whitespace-nowrap">Paiement 100% sécurisé</span>
                            </div>
                            <div className="hidden md:block w-px h-4 bg-naaya-dark/10"></div>
                            <div className="flex items-center gap-2 group cursor-help">
                                <div className="p-1.5 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                                    <IconHeart className="w-3.5 h-3.5 text-naaya-terracotta" />
                                </div>
                                <span className="font-medium whitespace-nowrap">Service client français (Sarah)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ========================================
          SECTION 2: TRUST BAR
          Biais: Effet de halo, Preuve sociale
      ======================================== */}
            <section className="bg-white py-6 border-y border-naaya-dark/5">
                <div className="max-w-7xl mx-auto px-4 md:px-6">
                    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 text-left md:text-center">
                        <div className="flex items-center gap-2 text-naaya-dark/70">
                            <IconHeart className="w-5 h-5 text-naaya-terracotta" />
                            <span className="font-medium">Déjà 12 847 familles nous font confiance</span>
                        </div>
                        <div className="hidden md:block w-px h-8 bg-naaya-dark/10"></div>
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-[10px] md:text-xs font-semibold px-2 md:px-3 py-1.5 bg-naaya-green/10 text-naaya-green rounded-full whitespace-nowrap">
                                🌱 Fabrication responsable
                            </span>
                            <span className="text-[10px] md:text-xs font-semibold px-2 md:px-3 py-1.5 bg-naaya-sage/10 text-naaya-dark rounded-full whitespace-nowrap">
                                🚫 Sans écran certifié
                            </span>
                            <span className="text-[10px] md:text-xs font-semibold px-2 md:px-3 py-1.5 bg-naaya-terracotta/10 text-naaya-terracotta rounded-full whitespace-nowrap">
                                🛡️ Garantie 2 ans
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ========================================
          SECTION 3: L'EXCELLENCE NAAYA
          Biais: Cadrage (features → bénéfices)
      ======================================== */}
            <section className="bg-gradient-to-b from-white to-naaya-cream/20 py-24 md:py-32">
                <div className="max-w-7xl mx-auto px-4 md:px-6">
                    <div className="text-center max-w-3xl mx-auto mb-16 md:mb-24">
                        <h2 className="text-4xl md:text-5xl font-bold text-naaya-dark font-heading mb-6 tracking-tight">
                            L'éveil par l'écoute,<br className="hidden md:block" /> sans compromis.
                        </h2>
                        <p className="text-lg text-naaya-dark/50 leading-relaxed font-medium">
                            Chaque détail de naaya a été pensé pour offrir une expérience sensorielle pure, favorisant le développement cognitif et émotionnel de votre enfant.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
                        {product.features.map((feature, idx) => {
                            const benefitMap: Record<string, { icon: string; title: string; benefit: string; color: string }> = {
                                "Sans écran et sans ondes (mode avion intégré)": {
                                    icon: "🛡️",
                                    title: "Zéro onde, Zéro écran",
                                    benefit: "Protégez les yeux et le sommeil. Un sanctuaire numérique pour son développement.",
                                    color: "bg-blue-50/50"
                                },
                                "Plus de 20 histoires incluses": {
                                    icon: "📚",
                                    title: "Un Univers de Contes",
                                    benefit: "20+ récits magiques déjà intégrés pour une immersion immédiate dès l'ouverture.",
                                    color: "bg-orange-50/50"
                                },
                                "Contenu évolutif via l'application (optionnel)": {
                                    icon: "🔄",
                                    title: "Culture évolutive",
                                    benefit: "Une bibliothèque qui grandit avec lui, s'adaptant à ses nouvelles curiosités.",
                                    color: "bg-naaya-sage/10"
                                },
                                "Batterie longue durée (8h d'autonomie)": {
                                    icon: "🔋",
                                    title: "Liberté totale",
                                    benefit: "8h de magie continue. Idéal pour les voyages et les rituels du soir.",
                                    color: "bg-green-50/50"
                                },
                                "Fabriquée avec des matériaux durables": {
                                    icon: "🌍",
                                    title: "Éthique & Durable",
                                    benefit: "Conçue pour durer des années, avec des matériaux respectueux de sa santé et de la planète.",
                                    color: "bg-naaya-cream"
                                }
                            };

                            const b = benefitMap[feature] || {
                                icon: "✨",
                                title: feature,
                                benefit: "Un avantage conçu pour son épanouissement.",
                                color: "bg-white"
                            };

                            return (
                                <div key={idx} className={`group p-10 rounded-[2.5rem] ${b.color} border border-black/[0.03] transition-all duration-500 hover:shadow-2xl hover:shadow-black/5 hover:-translate-y-2`}>
                                    <div className="text-5xl mb-8 transform transition-transform group-hover:scale-110 duration-500">{b.icon}</div>
                                    <h3 className="text-xl md:text-2xl font-bold text-naaya-dark mb-4 font-heading">{b.title}</h3>
                                    <p className="text-sm md:text-base text-naaya-dark/60 leading-relaxed font-medium">{b.benefit}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ========================================
          SECTION 4: STORYTELLING IMMERSIF
          Biais: Narration, Projection
      ======================================== */}
            <section className="bg-white py-24 md:py-32 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 md:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-32 items-center">
                        <div>
                            <h2 className="text-4xl md:text-6xl font-bold text-naaya-dark font-heading mb-10 leading-[1.1] tracking-tighter text-balance">
                                Ré-enchantez le rituel du coucher.
                            </h2>
                            <div className="space-y-6 text-xl text-naaya-dark/60 leading-relaxed font-medium italic">
                                <p>
                                    « Papa, raconte-moi une histoire du bout du monde. »
                                </p>
                                <p className="not-italic text-naaya-dark/70">
                                    Imaginez votre enfant s'évadant dans les steppes de Mongolie ou les forêts ancestrales d'Afrique, guidé par des voix apaisantes et des paysages sonores immersifs.
                                </p>
                                <p className="not-italic text-naaya-dark/70">
                                    naaya n'est pas qu'un objet. C'est un pont entre les cultures, une porte ouverte sur l'imaginaire qui respecte le rythme biologique de votre enfant.
                                </p>
                            </div>
                            <div className="mt-12 flex items-center gap-4">
                                <div className="w-12 h-12 bg-naaya-terracotta/10 rounded-full flex items-center justify-center">
                                    <IconCheck className="w-6 h-6 text-naaya-terracotta" />
                                </div>
                                <span className="text-lg font-bold text-naaya-dark">Alternative saine validée par les experts</span>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="absolute -top-20 -right-20 w-80 h-80 bg-naaya-sage/5 rounded-full blur-3xl"></div>
                            <div className="relative rounded-[3rem] overflow-hidden shadow-2xl transition-transform hover:scale-[1.02] duration-700">
                                <img
                                    src={product.images[1] || product.images[0]}
                                    alt="Moment magique avec Naaya"
                                    className="w-full h-auto object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>



            {/* ========================================
          SECTION 6: FAQ RAPIDE
          Biais: Anticipation objections, Transparence
      ======================================== */}
            <section className="bg-white py-16 md:py-20">
                <div className="max-w-4xl mx-auto px-4 md:px-6">
                    <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark text-left md:text-center font-heading mb-12">
                        Questions fréquentes
                    </h2>
                    <div className="space-y-4">
                        {[
                            {
                                q: "À partir de quel âge ?",
                                a: "naaya est recommandée à partir de 3 ans et jusqu'à 10 ans environ. Le contenu s'adapte à différents niveaux de compréhension."
                            },
                            {
                                q: "Combien d'histoires sont incluses ?",
                                a: "Plus de 20 histoires sont pré-chargées. Vous pouvez en ajouter d'autres via l'application (optionnel)."
                            },
                            {
                                q: "Comment ajouter du contenu ?",
                                a: "Via l'application mobile gratuite, vous pouvez synchroniser de nouvelles histoires en quelques clics."
                            },
                            {
                                q: "Quelle est l'autonomie de la batterie ?",
                                a: "Jusqu'à 8 heures d'écoute en continu. Parfait pour les longs trajets et plusieurs jours d'utilisation normale."
                            }
                        ].map((faq, idx) => (
                            <details key={idx} className="group bg-naaya-cream/30 rounded-xl p-6 cursor-pointer">
                                <summary className="font-semibold text-naaya-dark flex items-center justify-between">
                                    {faq.q}
                                    <span className="text-naaya-terracotta text-2xl group-open:rotate-45 transition-transform">+</span>
                                </summary>
                                <p className="text-naaya-dark/70 mt-4 leading-relaxed">{faq.a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* ========================================
          SECTION 7: GARANTIES & RÉASSURANCE
          Biais: Aversion à la perte inversée, Réciprocité
      ======================================== */}
            <section className="max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-24">
                <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark text-left md:text-center font-heading mb-12">
                    Essayez naaya sans risque
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                    <div className="text-left md:text-center p-10 bg-white rounded-[2.5rem] shadow-sm border border-black/[0.03] transition-all duration-500 hover:shadow-xl hover:-translate-y-1">
                        <div className="w-16 h-16 bg-naaya-green/10 rounded-full flex items-center justify-center mx-auto mb-8">
                            <IconCheck className="w-8 h-8 text-naaya-green" />
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold text-naaya-dark mb-4 font-heading">Satisfait ou Remboursé</h3>
                        <p className="text-naaya-dark/60 leading-relaxed font-medium">30 jours pour changer d'avis. Retour gratuit sans justification.</p>
                    </div>
                    <div className="text-left md:text-center p-10 bg-white rounded-[2.5rem] shadow-sm border border-black/[0.03] transition-all duration-500 hover:shadow-xl hover:-translate-y-1">
                        <div className="w-16 h-16 bg-naaya-terracotta/10 rounded-full flex items-center justify-center mx-auto mb-8">
                            <IconTruck className="w-8 h-8 text-naaya-terracotta" />
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold text-naaya-dark mb-4 font-heading">Livraison Offerte</h3>
                        <p className="text-naaya-dark/60 leading-relaxed font-medium">Dès 50€ d'achat. Expédition sous 48h en France métropolitaine.</p>
                    </div>
                    <div className="text-left md:text-center p-10 bg-white rounded-[2.5rem] shadow-sm border border-black/[0.03] transition-all duration-500 hover:shadow-xl hover:-translate-y-1">
                        <div className="w-16 h-16 bg-naaya-sage/10 rounded-full flex items-center justify-center mx-auto mb-8">
                            <IconShield className="w-8 h-8 text-naaya-sage" />
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold text-naaya-dark mb-4 font-heading">Garantie 2 Ans</h3>
                        <p className="text-naaya-dark/60 leading-relaxed font-medium">SAV réactif en français. Pièces de rechange disponibles.</p>
                    </div>
                </div>
            </section>

            {/* ========================================
          SECTION 8: CTA FINAL - L'APPEL À LA MAGIE
      ======================================== */}
            <section className="bg-naaya-dark py-24 md:py-32 relative overflow-hidden">
                {/* Background organic effect */}
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(233,78,22,0.1),transparent)] pointer-events-none"></div>

                <div className="max-w-4xl mx-auto px-4 md:px-6 text-center relative z-10">
                    <h2 className="text-4xl md:text-6xl font-bold text-white font-heading mb-8 tracking-tight">
                        Faites le premier pas vers une enfance sans écran.
                    </h2>
                    <p className="text-xl text-white/60 mb-12 max-w-2xl mx-auto leading-relaxed">
                        Rejoignez les milliers de familles qui ont choisi naaya pour cultiver l'imagination et la curiosité.
                    </p>

                    <button
                        className="group relative bg-naaya-terracotta text-white px-14 py-8 rounded-[2rem] font-bold text-2xl hover:bg-white hover:text-naaya-terracotta transition-all duration-700 shadow-2xl hover:shadow-[0_0_80px_rgba(255,255,255,0.2)] inline-flex items-center gap-6 font-heading"
                        onClick={async () => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            // Triggers the main checkout flow if integrated or simply smooth scroll back to buy box
                        }}
                    >
                        <span>Oui, j'offre ce cadeau à mon enfant</span>
                        <span className="text-3xl transition-transform group-hover:translate-x-2">→</span>
                    </button>

                    <div className="mt-12 flex flex-wrap justify-center items-center gap-8 text-[11px] font-bold text-white/30 uppercase tracking-[0.2em]">
                        <span className="flex items-center gap-2"><IconCheck className="w-4 h-4" /> Livraison Offerte</span>
                        <span className="flex items-center gap-2"><IconShield className="w-4 h-4" /> Garantie 2 Ans</span>
                        <span className="flex items-center gap-2"><IconStar className="w-4 h-4" /> 30 Jours d'essai</span>
                    </div>
                </div>
            </section>


            {/* Sticky Mobile CTA */}
            <div className={`fixed bottom-0 left-0 right-0 bg-white border-t border-naaya-dark/10 p-4 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-50 md:hidden transition-transform duration-300 ${isStickyVisible ? 'translate-y-0' : 'translate-y-full'}`}>
                <div className="flex items-center gap-4">
                    <div className="flex-col">
                        <p className="text-xs text-naaya-dark/50 font-bold uppercase">Prix</p>
                        <p className="text-2xl font-bold text-naaya-dark">{product.price.toFixed(2)} €</p>
                    </div>
                    <button
                        className="flex-grow bg-naaya-terracotta text-white py-3.5 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-transform font-heading flex items-center justify-center gap-2"
                        onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            // Une fois en haut, on peut trigger le clic sur le bouton principal si on veut, 
                            // ou simplement remonter pour voir les options/détails.
                            // Pour l'instant, simple scroll top vers le CTA principal.
                        }}
                    >
                        <span>Je commande</span>
                        <IconSparkles className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Styles CSS pour l'animation du carousel et shimmer */}
            <style>{`
                @keyframes scroll-left {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }

                @keyframes shimmer {
                    100% { transform: translateX(100%); }
                }

                .animate-scroll-left {
                    animation: scroll-left 40s linear infinite;
                }

                .animate-shimmer {
                    animation: shimmer 2s infinite;
                }

                .animate-pulse-slow {
                    animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }

                .animate-scroll-left:hover,
                .animate-scroll-left:active {
                    animation-play-state: paused;
                }

                /* Pause sur touch pour mobile */
                @media (hover: none) and (pointer: coarse) {
                    .animate-scroll-left:active {
                        animation-play-state: paused;
                    }
                }
            `}</style>
        </div>
    );
};

export default ProductPage;
