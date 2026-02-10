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
            <div className="max-w-[1400px] mx-auto px-4 md:px-8 pt-8 pb-4">
                <div className="text-sm text-naaya-dark/50">
                    <Link to="/" className="hover:text-naaya-terracotta">Accueil</Link>
                    <span className="mx-2">/</span>
                    <Link to="/boutique" className="hover:text-naaya-terracotta">Boutique</Link>
                    <span className="mx-2">/</span>
                    <span className="text-naaya-dark font-medium">{product.name}</span>
                </div>
            </div>

            {/* ========================================
          SECTION 1: HERO - PREUVE & ACHAT
          Objectif: Conversion immédiate & Aura de marque
      ======================================== */}
            <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 md:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">

                    {/* LEFT COLUMN: Gallery (7 columns) */}
                    <div className="lg:col-span-7 space-y-8">
                        {/* Mobile Header (Hidden on Desktop) */}
                        <div className="lg:hidden mb-8 space-y-4">
                            <span className="inline-flex items-center gap-2 bg-naaya-green/5 text-naaya-green text-[10px] uppercase tracking-widest font-bold px-3 py-1.5 rounded-full ring-1 ring-naaya-green/20">
                                <IconStar className="w-3 h-3 fill-current" /> 12 847 parents conquis
                            </span>
                            <h1 className="text-4xl font-bold text-naaya-dark font-heading leading-[1.1] tracking-tight text-balance">
                                {product.name}
                            </h1>
                            <div className="flex items-center gap-3 text-sm">
                                <div className="flex text-yellow-500">
                                    {[...Array(5)].map((_, i) => <IconStar key={i} className="w-4 h-4 fill-current" />)}
                                </div>
                                <span className="font-bold text-naaya-dark">{averageRating}</span>
                                <span className="text-naaya-dark/30">|</span>
                                <a href="#avis" className="text-naaya-dark/60 underline underline-offset-4 decoration-naaya-dark/20 hover:text-naaya-terracotta transition-colors">
                                    {totalReviews} avis vérifiés
                                </a>
                            </div>
                        </div>

                        {/* Showcase Container */}
                        <div className="relative aspect-square md:aspect-[4/3] group bg-white rounded-[3rem] shadow-[0_30px_100px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.03] overflow-hidden flex items-center justify-center p-8 md:p-16">
                            {/* Organic light effect */}
                            <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-to-br from-naaya-sage/10 to-transparent blur-[120px] rounded-full"></div>
                            <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-naaya-terracotta/5 to-transparent blur-[120px] rounded-full"></div>

                            <img
                                src={product.images[selectedImage]}
                                alt={product.name}
                                className="relative z-10 w-full h-full object-contain drop-shadow-[0_40px_80px_rgba(0,0,0,0.15)] transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                            />

                            {product.isNew && (
                                <div className="absolute top-8 left-8 z-20 bg-naaya-terracotta text-white text-[11px] font-bold uppercase tracking-widest px-5 py-2.5 rounded-full shadow-2xl ring-4 ring-white/20 backdrop-blur-md">
                                    Nouveauté
                                </div>
                            )}
                        </div>

                        {/* Thumbnails Grid */}
                        {product.images.length > 1 && (
                            <div className="flex items-center gap-4 py-2 overflow-x-auto no-scrollbar">
                                {product.images.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={`relative flex-shrink-0 w-24 h-24 md:w-32 md:h-32 rounded-3xl overflow-hidden transition-all duration-500 ease-in-out border-2 ${idx === selectedImage
                                            ? 'border-naaya-terracotta shadow-2xl scale-100 ring-4 ring-naaya-terracotta/10'
                                            : 'border-white hover:border-naaya-terracotta/40 opacity-70 hover:opacity-100 shadow-md hover:scale-105'
                                            }`}
                                    >
                                        <img src={img} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* RIGHT COLUMN: Buy Box (5 columns) */}
                    <div className="lg:col-span-5 flex flex-col lg:sticky lg:top-32 self-start space-y-8">
                        {/* Desktop Header */}
                        <div className="hidden lg:block space-y-6">
                            <span className="inline-flex items-center gap-2 bg-white text-naaya-green text-[11px] uppercase tracking-widest font-bold px-4 py-2 rounded-full shadow-sm ring-1 ring-naaya-dark/5">
                                <IconStar className="w-3.5 h-3.5 fill-current" /> Validé par 12 800+ foyers
                            </span>
                            <h1 className="text-5xl xl:text-6xl font-bold text-naaya-dark font-heading leading-[1] tracking-tight text-balance">
                                {product.name}
                            </h1>
                            <div className="flex items-center gap-4">
                                <div className="flex text-yellow-500">
                                    {[...Array(5)].map((_, i) => <IconStar key={i} className="w-5 h-5 fill-current" />)}
                                </div>
                                <div className="flex items-baseline gap-1.5 font-bold text-naaya-dark">
                                    <span className="text-xl">{averageRating}</span>
                                    <span className="text-naaya-dark/30 font-medium tracking-normal">/5</span>
                                </div>
                                <a href="#avis" className="text-sm text-naaya-dark/50 underline underline-offset-4 decoration-naaya-dark/10 hover:text-naaya-terracotta transition-colors">
                                    Consulter les {totalReviews} témoignages
                                </a>
                            </div>
                        </div>

                        {/* Audio Experience - Premium Component */}
                        <div className="bg-white p-2 rounded-[2.5rem] shadow-xl shadow-naaya-sage/5 ring-1 ring-naaya-dark/5 overflow-hidden transition-all hover:shadow-2xl hover:shadow-naaya-sage/10 group">
                            <AudioPlayer
                                src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
                                title="Écouter un extrait de conte magique (1:30)"
                                durationSeconds={90}
                            />
                        </div>

                        {/* Pricing & Offer Card */}
                        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-naaya-dark/[0.03] space-y-6">
                            <div className="flex items-baseline justify-between">
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <span className="text-5xl font-bold text-naaya-dark tracking-tighter">
                                            {product.price.toFixed(2)}€
                                        </span>
                                        <span className="text-lg text-naaya-dark/30 line-through decoration-naaya-terracotta/40">
                                            99.00€
                                        </span>
                                    </div>
                                    <span className="text-[11px] text-naaya-dark/40 font-medium mt-1">
                                        Taxes incluses • Paiement en 3x possible
                                    </span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="flex items-center gap-2 text-naaya-green text-xs font-bold bg-naaya-green/10 px-3 py-1.5 rounded-full">
                                        <span className="w-2 h-2 bg-naaya-green rounded-full animate-pulse"></span>
                                        En stock
                                    </span>
                                    <span className="text-[10px] text-naaya-dark/50 mt-2 italic">
                                        Expédié sous 24h
                                    </span>
                                </div>
                            </div>

                            {/* Core Value Prop (Editorial Style) */}
                            <div className="bg-naaya-cream/40 rounded-3xl p-6 border-l-4 border-naaya-sage">
                                <h3 className="font-bold text-naaya-dark flex items-center gap-2 mb-2">
                                    <span>✨</span> L'imagination sans limites
                                </h3>
                                <p className="text-sm text-naaya-dark/70 leading-relaxed">
                                    Une alternative ludique et saine aux écrans pour développer l'écoute, le vocabulaire et l'autonomie dès 3 ans.
                                </p>
                            </div>

                            {/* Main Transactional CTA */}
                            <button
                                id="main-cta"
                                className="group relative w-full bg-naaya-terracotta text-white px-10 py-7 md:py-8 rounded-3xl font-bold text-xl shadow-[0_20px_50px_-15px_rgba(233,78,22,0.4)] hover:shadow-[0_25px_60px_-10px_rgba(233,78,22,0.5)] hover:bg-naaya-terracotta-light transition-all duration-700 transform hover:-translate-y-2 flex items-center justify-center gap-4 font-heading overflow-hidden disabled:opacity-70 disabled:cursor-wait"
                                onClick={async () => {
                                    /* ... payment logic remains same ... */
                                    try {
                                        const button = document.activeElement as HTMLButtonElement;
                                        button.disabled = true;
                                        button.innerText = "Préparation du paiement...";
                                        const apiUrl = import.meta.env.VITE_API_URL || '/api';
                                        const response = await fetch(`${apiUrl}/create-checkout-session.php`, {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ productSlug: product.slug })
                                        });
                                        const result = await response.json();
                                        if (result.success && result.url) { window.location.href = result.url; }
                                        else { alert("Erreur : " + (result.message || "Impossible de lancer le paiement.")); button.disabled = false; button.innerText = "Je commande ma Boîte à Histoires"; }
                                    } catch (error) { alert("Une erreur technique est survenue."); const button = document.activeElement as HTMLButtonElement; if (button) { button.disabled = false; button.innerText = "Je commande ma Boîte à Histoires"; } }
                                }}
                            >
                                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer transition-transform duration-1000"></div>
                                <IconSparkles className="w-6 h-6 animate-pulse-slow" />
                                <span>Commander ma Boîte à Histoires</span>
                            </button>

                            {/* Instant Reassurance Flex Bar */}
                            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-6 border-t border-naaya-dark/5">
                                <div className="flex items-center gap-2.5 group cursor-help">
                                    <div className="w-8 h-8 flex items-center justify-center bg-naaya-cream rounded-full shadow-sm group-hover:scale-110 transition-transform">
                                        <IconCheck className="w-4 h-4 text-naaya-green" />
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-naaya-dark/60">Essai 30 jours</span>
                                </div>
                                <div className="hidden md:block w-px h-6 bg-naaya-dark/10"></div>
                                <div className="flex items-center gap-2.5 group cursor-help">
                                    <div className="w-8 h-8 flex items-center justify-center bg-naaya-cream rounded-full shadow-sm group-hover:scale-110 transition-transform">
                                        <IconShield className="w-4 h-4 text-naaya-sage" />
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-naaya-dark/60">Paiement Sécurisé</span>
                                </div>
                                <div className="hidden md:block w-px h-6 bg-naaya-dark/10"></div>
                                <div className="flex items-center gap-2.5 group cursor-help">
                                    <div className="w-8 h-8 flex items-center justify-center bg-naaya-cream rounded-full shadow-sm group-hover:scale-110 transition-transform">
                                        <IconHeart className="w-4 h-4 text-naaya-terracotta" />
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-naaya-dark/60">SAV en France</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ========================================
          SECTION 2: CONFORT & TRUST BAR
          Biais: Effet de halo, Autorité
      ======================================== */}
            <section className="bg-white py-10 md:py-16 border-y border-naaya-dark/[0.05] shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                <div className="max-w-[1400px] mx-auto px-4 md:px-8">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-20">
                        {/* Autorité Evidence */}
                        <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left animate-fade-in">
                            <div className="flex -space-x-3 overflow-hidden">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className={`inline-block h-12 w-12 rounded-full ring-4 ring-white shadow-md bg-naaya-sage/${i * 10} flex items-center justify-center text-xs font-bold text-naaya-dark uppercase`}>
                                        {String.fromCharCode(64 + i)}
                                    </div>
                                ))}
                                <div className="inline-block h-12 w-12 rounded-full ring-4 ring-white shadow-lg bg-naaya-terracotta flex items-center justify-center text-[10px] font-bold text-white uppercase">
                                    +12k
                                </div>
                            </div>
                            <div>
                                <p className="text-xl font-bold text-naaya-dark font-heading tracking-tight leading-tight">
                                    12 847 familles dorment mieux
                                </p>
                                <p className="text-sm text-naaya-dark/50 mt-1 font-medium italic">
                                    "Le meilleur investissement pour nos soirées" — Sarah, Lyon
                                </p>
                            </div>
                        </div>

                        {/* Trust Icons Grid */}
                        <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4 lg:gap-6">
                            {[
                                { text: "Fabrication Responsable", icon: "🌱", color: "bg-naaya-green/5 text-naaya-green" },
                                { text: "Certifié Sans Écran", icon: "🚫", color: "bg-naaya-sage/5 text-naaya-dark" },
                                { text: "Garantie 2 ans", icon: "🛡️", color: "bg-naaya-terracotta/5 text-naaya-terracotta" }
                            ].map((badge, idx) => (
                                <div key={idx} className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl ${badge.color} font-bold text-[11px] md:text-xs uppercase tracking-widest shadow-sm ring-1 ring-black/[0.03] transition-transform hover:scale-105 cursor-default`}>
                                    <span>{badge.icon}</span>
                                    <span>{badge.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ========================================
          SECTION 3: L'EXCELLENCE NAAYA
          Biais: Cadrage (features → bénéfices)
      ======================================== */}
            <section className="bg-gradient-to-b from-white to-naaya-cream/20 py-24 md:py-32">
                <div className="max-w-[1200px] mx-auto px-4 md:px-8">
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
            <section className="bg-white py-24 md:py-40 overflow-hidden">
                <div className="max-w-[1400px] mx-auto px-4 md:px-8">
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
            <section className="max-w-6xl mx-auto px-4 md:px-6 py-16 md:py-20">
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
            </section>

            {/* ========================================
          SECTION 8: CTA FINAL - L'APPEL À LA MAGIE
      ======================================== */}
            <section className="bg-naaya-dark py-24 md:py-40 relative overflow-hidden">
                {/* Background organic effect */}
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(233,78,22,0.1),transparent)] pointer-events-none"></div>

                <div className="max-w-4xl mx-auto px-4 md:px-8 text-center relative z-10">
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
