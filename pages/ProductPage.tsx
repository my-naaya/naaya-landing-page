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

    // Mock data for reviews (social proof)
    const mockReviews = [
        {
            name: "Sophie M.",
            role: "Maman de 2 enfants",
            rating: 5,
            comment: "Ma fille de 4 ans adore ! Enfin une alternative saine aux tablettes. Les histoires sont captivantes et elle s'endort paisiblement.",
            verified: true
        },
        {
            name: "Thomas D.",
            role: "Papa de 3 enfants",
            rating: 5,
            comment: "Excellent investissement. Mes enfants redécouvrent le plaisir d'écouter des histoires. La qualité audio est top !",
            verified: true
        },
        {
            name: "Amina K.",
            role: "Maman de 1 enfant",
            rating: 4,
            comment: "Mon fils de 6 ans est ravi de découvrir des contes du monde entier. Parfait pour élargir ses horizons culturels.",
            verified: true
        }
    ];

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
          Biais: Preuve sociale, Autorité, Rareté
      ======================================== */}
            {/* ========================================
          SECTION 1: ABOVE THE FOLD OPTIMISÉ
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
                        {/* Main Image - Premium 'Floating' Style with Left Alignment */}
                        <div className="relative group flex items-start justify-start p-6 md:p-10 bg-gradient-to-br from-white/50 to-naaya-cream/30 rounded-[3rem] shadow-inner shadow-white">
                            {/* Decorative background blob */}
                            <div className="absolute inset-0 bg-naaya-terracotta/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2 scale-75 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

                            <img
                                src={product.images[selectedImage]}
                                alt={product.name}
                                className="relative z-10 w-full h-auto object-contain max-h-[550px] drop-shadow-[0_20px_50px_rgba(0,0,0,0.12)] transition-transform duration-700 group-hover:scale-105"
                            />

                            {product.isNew && (
                                <div className="absolute top-6 left-6 z-20 bg-naaya-terracotta text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg ring-2 ring-white/20 backdrop-blur-sm">
                                    ✨ Nouveauté
                                </div>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {product.images.length > 1 && (
                            <div className="flex flex-wrap gap-4 justify-start">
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
                    <div className="flex flex-col md:sticky md:top-32 self-start lg:col-span-5">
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
            </section >

            {/* ========================================
          SECTION 3: BÉNÉFICES CLÉS
          Biais: Cadrage (features → bénéfices)
          MOVED UP for better CRO (Features First)
      ======================================== */}
            < section className="bg-gradient-to-b from-white to-naaya-cream/30 py-12 md:py-20" >
                <div className="max-w-6xl mx-auto px-4 md:px-6">
                    <h2 className="text-2xl md:text-4xl font-bold text-naaya-dark text-left md:text-center font-heading mb-8 md:mb-12">
                        Pourquoi les parents adorent naaya
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
                        {product.features.map((feature, idx) => {
                            // Transformer features en bénéfices
                            const benefitMap: Record<string, { icon: string; title: string; benefit: string }> = {
                                "Sans écran et sans ondes (mode avion intégré)": {
                                    icon: "🛡️",
                                    title: "Zéro onde, zéro écran",
                                    benefit: "Protégez les yeux et le sommeil de votre enfant. Mode avion automatique pour une tranquillité totale."
                                },
                                "Plus de 20 histoires incluses": {
                                    icon: "📚",
                                    title: "20+ histoires captivantes",
                                    benefit: "Des heures d'écoute dès la première utilisation. Contes, légendes et récits du monde entier."
                                },
                                "Contenu évolutif via l'application (optionnel)": {
                                    icon: "🔄",
                                    title: "Bibliothèque évolutive",
                                    benefit: "Ajoutez de nouvelles histoires quand vous le souhaitez. Contenu adapté à l'âge de votre enfant."
                                },
                                "Batterie longue durée (8h d'autonomie)": {
                                    icon: "🔋",
                                    title: "8h d'autonomie",
                                    benefit: "Parfait pour les longs trajets, les siestes et les soirées. Une charge = plusieurs jours d'utilisation."
                                },
                                "Fabriquée avec des matériaux durables": {
                                    icon: "🌍",
                                    title: "Conçue pour durer",
                                    benefit: "Matériaux robustes et responsables. Résiste aux petites mains curieuses et aux aventures du quotidien."
                                }
                            };

                            const mappedBenefit = benefitMap[feature] || {
                                icon: "✨",
                                title: feature,
                                benefit: "Un avantage pensé pour votre enfant."
                            };

                            return (
                                <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                                    <div className="text-4xl mb-4">{mappedBenefit.icon}</div>
                                    <h3 className="text-lg md:text-xl font-bold text-naaya-dark mb-2">{mappedBenefit.title}</h3>
                                    <p className="text-sm md:text-base text-naaya-dark/70">{mappedBenefit.benefit}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section >

            {/* ========================================
          SECTION 4: STORYTELLING ÉMOTIONNEL
          Biais: Narration, Projection identitaire
      ======================================== */}
            < section className="max-w-4xl mx-auto px-4 md:px-6 py-12 md:py-24 text-left md:text-center bg-white rounded-3xl my-8 md:my-12 shadow-sm border border-naaya-cream/50" >
                <h2 className="text-2xl md:text-4xl font-bold text-naaya-dark font-heading mb-6">
                    Offrez à votre enfant un monde d'histoires… sans écran
                </h2>
                <div className="prose prose-lg mx-auto text-naaya-dark/70 leading-relaxed text-base md:text-lg">
                    <p className="mb-4">
                        Imaginez votre enfant découvrir les légendes du monde entier, s'endormir bercé par des contes apaisants,
                        développer son vocabulaire et son imaginaire… tout en protégeant ses yeux et son sommeil.
                    </p>
                    <p>
                        naaya, c'est la conteuse audio qui célèbre la diversité culturelle et offre une alternative saine aux écrans.
                        Une expérience d'écoute pure, immersive et éducative pour les enfants de 3 à 10 ans.
                    </p>
                </div>
            </section >

            {/* ========================================
          SECTION 5: AVIS CLIENTS (SOCIAL PROOF)
          Biais: Preuve sociale massive, Similarité
      ======================================== */}
            < section className="max-w-6xl mx-auto px-4 md:px-6 py-16 md:py-20" >
                <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark text-left md:text-center font-heading mb-4">
                    Ce que disent les parents
                </h2>
                <p className="text-left md:text-center text-naaya-dark/60 mb-12">Rejoignez des milliers de familles conquises</p>

                {/* Version Desktop: Grille statique */}
                <div className="hidden md:grid grid-cols-3 gap-6">
                    {mockReviews.map((review, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-naaya-cream/20">
                            <div className="flex items-center gap-1 mb-3">
                                {[...Array(review.rating)].map((_, i) => (
                                    <IconStar key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                                ))}
                            </div>
                            <p className="text-naaya-dark/80 mb-4 italic">"{review.comment}"</p>
                            <div className="flex items-center gap-2">
                                <div className="w-10 h-10 bg-naaya-sage/20 rounded-full flex items-center justify-center text-naaya-dark font-bold">
                                    {review.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-semibold text-naaya-dark text-sm">{review.name}</p>
                                    <p className="text-xs text-naaya-dark/50">{review.role}</p>
                                </div>
                                {review.verified && (
                                    <IconCheck className="w-4 h-4 text-naaya-green ml-auto" />
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Version Mobile: Carrousel auto-défilant */}
                <div className="md:hidden relative -mx-4 overflow-hidden">
                    {/* Gradients de fondu sur les côtés */}
                    <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-naaya-cream to-transparent z-10 pointer-events-none"></div>
                    <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-naaya-cream to-transparent z-10 pointer-events-none"></div>

                    <div className="flex gap-4 animate-scroll-left px-4 py-2 hover:pause-animation">
                        {[...mockReviews, ...mockReviews].map((review, idx) => (
                            <div key={idx} className="flex-shrink-0 w-[280px] bg-white p-6 rounded-2xl shadow-sm border border-naaya-cream/20">
                                <div className="flex items-center gap-1 mb-3">
                                    {[...Array(review.rating)].map((_, i) => (
                                        <IconStar key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                                    ))}
                                </div>
                                <p className="text-naaya-dark/80 mb-4 italic text-sm">"{review.comment}"</p>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-naaya-sage/20 rounded-full flex items-center justify-center text-naaya-dark font-bold text-xs">
                                        {review.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-naaya-dark text-xs">{review.name}</p>
                                        <p className="text-[10px] text-naaya-dark/50">{review.role}</p>
                                    </div>
                                    {review.verified && (
                                        <IconCheck className="w-3 h-3 text-naaya-green ml-auto" />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section >

            {/* ========================================
          SECTION 6: FAQ RAPIDE
          Biais: Anticipation objections, Transparence
      ======================================== */}
            < section className="bg-white py-16 md:py-20" >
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
            </section >

            {/* ========================================
          SECTION 7: GARANTIES & RÉASSURANCE
          Biais: Aversion à la perte inversée, Réciprocité
      ======================================== */}
            < section className="max-w-6xl mx-auto px-4 md:px-6 py-16 md:py-20" >
                <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark text-left md:text-center font-heading mb-12">
                    Essayez naaya sans risque
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="text-left md:text-center p-8 bg-white rounded-2xl shadow-sm">
                        <div className="w-16 h-16 bg-naaya-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <IconCheck className="w-8 h-8 text-naaya-green" />
                        </div>
                        <h3 className="text-xl font-bold text-naaya-dark mb-3">Satisfait ou Remboursé</h3>
                        <p className="text-naaya-dark/70">30 jours pour changer d'avis. Retour gratuit sans justification.</p>
                    </div>
                    <div className="text-left md:text-center p-8 bg-white rounded-2xl shadow-sm">
                        <div className="w-16 h-16 bg-naaya-terracotta/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <IconTruck className="w-8 h-8 text-naaya-terracotta" />
                        </div>
                        <h3 className="text-xl font-bold text-naaya-dark mb-3">Livraison Offerte</h3>
                        <p className="text-naaya-dark/70">Dès 50€ d'achat. Expédition sous 48h en France métropolitaine.</p>
                    </div>
                    <div className="text-left md:text-center p-8 bg-white rounded-2xl shadow-sm">
                        <div className="w-16 h-16 bg-naaya-sage/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <IconShield className="w-8 h-8 text-naaya-sage" />
                        </div>
                        <h3 className="text-xl font-bold text-naaya-dark mb-3">Garantie 2 Ans</h3>
                        <p className="text-naaya-dark/70">SAV réactif en français. Pièces de rechange disponibles.</p>
                    </div>
                </div>
            </section >

            {/* ========================================
          SECTION 8: CTA FINAL
          Biais: Urgence (optionnel), Répétition CTA
      ======================================== */}
            < section className="bg-gradient-to-br from-naaya-terracotta/10 to-naaya-sage/10 py-16" >
                <div className="max-w-3xl mx-auto px-4 md:px-6 text-left md:text-center">
                    {/* Urgence si stock limité (à activer selon les données réelles) */}
                    {/* <div className="inline-block bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-2 rounded-full mb-6 text-sm font-semibold">
            ⚠️ Plus que 3 exemplaires en stock
          </div> */}

                    <h2 className="text-3xl md:text-4xl font-bold text-naaya-dark font-heading mb-6">
                        Prêt à offrir le cadeau de l'imaginaire ?
                    </h2>
                    <p className="text-lg text-naaya-dark/70 mb-8">
                        Rejoignez les milliers de familles qui ont choisi naaya pour éveiller la curiosité de leurs enfants.
                    </p>

                    <button
                        className="bg-naaya-terracotta text-white px-12 py-5 rounded-2xl font-bold text-xl hover:bg-naaya-terracotta-light hover:shadow-[0_0_40px_rgba(233,78,22,0.5)] transition-all transform hover:scale-105 inline-flex items-center justify-center gap-3 font-heading disabled:opacity-70 disabled:cursor-wait"
                        onClick={async () => {
                            try {
                                const button = document.activeElement as HTMLButtonElement;
                                button.disabled = true;
                                button.innerText = "Chargement...";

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
                                    button.innerText = "Oui, je commande maintenant";
                                }
                            } catch (error) {
                                alert("Une erreur technique est survenue.");
                                const button = document.activeElement as HTMLButtonElement;
                                if (button) {
                                    button.disabled = false;
                                    button.innerText = "Oui, je commande maintenant";
                                }
                            }
                        }}
                    >
                        <span>Oui, je commande maintenant</span>
                        <span className="text-2xl">→</span>
                    </button>

                    <p className="text-sm text-naaya-dark/50 mt-6">
                        Livraison offerte • Paiement sécurisé • Garantie satisfait ou remboursé
                    </p>
                </div>
            </section >


            {/* Sticky Mobile CTA */}
            < div
                className={`fixed bottom-0 left-0 right-0 bg-white border-t border-naaya-dark/10 p-4 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-50 md:hidden transition-transform duration-300 ${isStickyVisible ? 'translate-y-0' : 'translate-y-full'}`}
            >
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
            </div >

            {/* Styles CSS pour l'animation du carousel et shimmer */}
            < style > {`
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
            `}</style >
        </div >
    );
};

export default ProductPage;
