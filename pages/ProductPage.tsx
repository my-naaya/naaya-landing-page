import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { products } from '../data/products';
import { IconSparkles, IconCheck, IconShield, IconTruck, IconHeart, IconStar } from '../components/Icons';
import AudioPlayer from '../components/AudioPlayer';

const ProductPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const product = products.find(p => p.slug === slug);
    const [selectedImage, setSelectedImage] = useState(0);

    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    if (!product) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#fffce8] p-8 font-sans text-[#1a281f]">
                <h2 className="text-3xl font-bold font-heading mb-4">Produit introuvable</h2>
                <Link to="/boutique" className="text-[#e94e16] underline hover:text-[#d6410d] font-semibold">
                    Retour à la boutique
                </Link>
            </div>
        );
    }

    const averageRating = 4.8;
    const totalReviews = 247;

    return (
        <div className="bg-[#fffce8] min-h-screen font-sans text-[#1a281f]">

            {/* Breadcrumb - Padding aligné avec le reste */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-8 pb-4">
                <div className="text-sm font-medium opacity-60 flex items-center gap-2">
                    <Link to="/" className="hover:text-[#e94e16] transition-colors">Accueil</Link>
                    <span>/</span>
                    <Link to="/boutique" className="hover:text-[#e94e16] transition-colors">Boutique</Link>
                    <span>/</span>
                    <span className="text-[#1a281f] font-bold">{product.name}</span>
                </div>
            </div>

            {/* ERROR-PROOF HERO SECTION */}
            <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16 lg:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

                    {/* LEFT COLUMN: VISUALS (7 cols) */}
                    <div className="lg:col-span-7">
                        {/* Image principale - Respect strict des ratios et object-cover */}
                        <div className="aspect-square md:aspect-[4/3] lg:aspect-[16/10] rounded-2xl overflow-hidden shadow-lg bg-[#f6deae] relative group">
                            <img
                                src={product.images[selectedImage]}
                                alt={product.name}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            {product.isNew && (
                                <div className="absolute top-4 left-4 bg-[#e94e16] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                                    Nouveauté
                                </div>
                            )}
                        </div>

                        {/* ESPACE OBLIGATOIRE 24px (mt-6) */}
                        <div className="mt-6">
                            {product.images.length > 1 && (
                                <div className="grid grid-cols-4 gap-4">
                                    {product.images.map((img, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setSelectedImage(i)}
                                            className={`aspect-square rounded-lg overflow-hidden cursor-pointer bg-[#f6deae] transition-all duration-200 min-h-[80px] md:min-h-[100px] ${selectedImage === i ? 'ring-2 ring-[#e94e16]' : 'hover:ring-2 hover:ring-[#e94e16]/50'}`}
                                        >
                                            <img
                                                src={img}
                                                alt={`Vue ${i + 1}`}
                                                className="w-full h-full object-cover" // Toujours object-cover
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT COLUMN: INFO & BUY (5 cols) - Sticky */}
                    <div className="lg:col-span-5 flex flex-col lg:sticky lg:top-8 space-y-8">

                        {/* Header Info */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="bg-[#1a281f]/5 text-[#1a281f] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                    Nouvelle Édition
                                </span>
                                <div className="flex items-center gap-1 text-[#e94e16]">
                                    {[...Array(5)].map((_, i) => <IconStar key={i} className="w-4 h-4 fill-current" />)}
                                    <span className="text-xs font-bold text-[#1a281f] ml-1">{averageRating}/5</span>
                                    <span className="text-xs text-[#1a281f]/50">({totalReviews} avis)</span>
                                </div>
                            </div>

                            <h1 className="text-4xl md:text-5xl font-bold text-[#1a281f] font-heading leading-tight">
                                {product.name}
                            </h1>

                            <p className="text-lg text-[#1a281f]/70 leading-relaxed font-medium">
                                L'alternative saine aux écrans qui éveille l'imaginaire des enfants.
                                <span className="block mt-2 text-[#e94e16] font-bold text-sm">Validé par les orthophonistes.</span>
                            </p>

                            <div className="flex items-baseline gap-4 pt-2">
                                <span className="text-4xl font-bold text-[#1a281f]">{product.price.toFixed(2)}€</span>
                                <span className="text-xl text-[#1a281f]/40 line-through">99.00€</span>
                            </div>
                        </div>

                        {/* Audio Demo Card */}
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-[#1a281f]/5">
                            <AudioPlayer
                                src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
                                title="Écouter un extrait magique"
                                durationSeconds={90}
                            />
                        </div>

                        {/* CTA Section */}
                        <div className="space-y-4 pt-4 border-t border-[#1a281f]/10">
                            <button
                                className="w-full bg-[#e94e16] text-white h-14 rounded-xl font-bold text-lg shadow-lg hover:bg-[#d6410d] hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98]"
                                onClick={async () => {
                                    try {
                                        const btn = document.activeElement as HTMLButtonElement;
                                        const originalText = btn.innerHTML;
                                        btn.disabled = true;
                                        btn.innerHTML = '<span>Préparation...</span>';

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
                                            alert("Erreur: " + (result.message || "Problème technique"));
                                            btn.disabled = false;
                                            btn.innerHTML = originalText;
                                        }
                                    } catch (e) {
                                        alert("Erreur de connexion");
                                        const btn = document.activeElement as HTMLButtonElement;
                                        if (btn) btn.disabled = false;
                                    }
                                }}
                            >
                                <IconSparkles className="w-5 h-5" />
                                <span>Ajouter au panier</span>
                            </button>

                            <div className="flex justify-center items-center gap-6 text-xs font-semibold text-[#1a281f]/60">
                                <span className="flex items-center gap-1.5"><IconCheck className="w-4 h-4 text-[#e94e16]" /> En stock</span>
                                <span className="flex items-center gap-1.5"><IconTruck className="w-4 h-4 text-[#e94e16]" /> Livraison 48h</span>
                                <span className="flex items-center gap-1.5"><IconShield className="w-4 h-4 text-[#e94e16]" /> Garantie 2 ans</span>
                            </div>
                        </div>

                        {/* Reassurance Cards */}
                        <div className="grid grid-cols-2 gap-4 pt-4">
                            <div className="bg-white p-4 rounded-xl border border-[#1a281f]/5 flex flex-col gap-2">
                                <IconHeart className="w-5 h-5 text-[#e94e16]" />
                                <span className="text-sm font-bold text-[#1a281f]">30 Jours d'essai</span>
                                <span className="text-xs text-[#1a281f]/60">Satisfait ou remboursé</span>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-[#1a281f]/5 flex flex-col gap-2">
                                <IconCheck className="w-5 h-5 text-[#e94e16]" />
                                <span className="text-sm font-bold text-[#1a281f]">Sans écran</span>
                                <span className="text-xs text-[#1a281f]/60">Certifié éveil sain</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION: FEATURES (Excellence) */}
            <section className="py-12 md:py-16 lg:py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold font-heading text-[#1a281f] mb-6">
                            L'excellence pour votre enfant
                        </h2>
                        <p className="text-lg text-[#1a281f]/70">
                            Conçu avec des experts de la petite enfance pour garantir une expérience d'écoute sûre et enrichissante.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                        {/* Feature Cards style Naaya */}
                        {[
                            { icon: "🛡️", title: "Zéro Onde & Écran", text: "Un environnement totalement sécurisé pour le développement cognitif." },
                            { icon: "🔋", title: "8h d'Autonomie", text: "Une batterie longue durée pour accompagner tous les voyages." },
                            { icon: "🌍", title: "Matériaux Nobles", text: "Plastiques recyclés et bois certifié pour un jouet durable." }
                        ].map((feat, i) => (
                            <div key={i} className="bg-[#fffce8] p-6 lg:p-8 rounded-2xl border border-[#1a281f]/5 hover:shadow-lg transition-shadow duration-300">
                                <div className="text-4xl mb-6 bg-white w-16 h-16 flex items-center justify-center rounded-full shadow-sm">{feat.icon}</div>
                                <h3 className="text-xl font-bold font-heading text-[#1a281f] mb-3">{feat.title}</h3>
                                <p className="text-[#1a281f]/70 leading-relaxed">{feat.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SECTION: STORYTELLING */}
            <section className="py-12 md:py-16 lg:py-20 bg-[#f6deae]/20 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-center">
                        <div className="order-2 md:order-1 relative">
                            <div className="absolute -top-10 -left-10 w-full h-full bg-[#f6deae] rounded-[3rem] -z-10 transform -rotate-2"></div>
                            {product.images[1] && (
                                <img
                                    src={product.images[1]}
                                    alt="Ambiance"
                                    className="w-full h-auto rounded-2xl shadow-xl object-cover aspect-[4/5] md:aspect-square"
                                />
                            )}
                        </div>
                        <div className="order-1 md:order-2 space-y-6">
                            <h2 className="text-3xl md:text-4xl font-bold font-heading text-[#1a281f]">
                                Le retour au calme.
                            </h2>
                            <p className="text-lg text-[#1a281f]/80 leading-relaxed">
                                Dans un monde hyper-connecté, naaya offre une bulle de sérénité. L'enfant redevient acteur de son imaginaire, guidé par des voix douces et des ambiances sonores travaillées.
                            </p>
                            <ul className="space-y-4 pt-4">
                                {[
                                    "Favorise l'endormissement autonome",
                                    "Enrichit le vocabulaire dès 3 ans",
                                    "Développe la capacité d'attention"
                                ].map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 text-[#1a281f] font-medium">
                                        <div className="w-6 h-6 rounded-full bg-[#e94e16]/10 flex items-center justify-center">
                                            <IconCheck className="w-3.5 h-3.5 text-[#e94e16]" />
                                        </div>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION: CTA FINAL */}
            <section className="py-12 md:py-20 bg-[#1a281f] text-white text-center">
                <div className="max-w-4xl mx-auto px-4 md:px-6">
                    <h2 className="text-3xl md:text-5xl font-bold font-heading mb-6 md:mb-8 text-[#fffce8]">
                        Offrez-lui le pouvoir d'imaginer
                    </h2>
                    <p className="text-lg md:text-xl text-white/70 mb-10 max-w-2xl mx-auto">
                        Rejoignez les 12 000 familles qui ont choisi de grandir sans écran.
                    </p>
                    <button
                        className="bg-[#e94e16] text-white px-8 py-5 rounded-full font-bold text-xl shadow-2xl hover:bg-white hover:text-[#e94e16] transition-all duration-300 inline-flex items-center gap-3 transform hover:-translate-y-1"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                        <span>Commander maintenant</span>
                        <span className="text-2xl">→</span>
                    </button>
                    <div className="mt-8 flex justify-center gap-6 text-sm font-medium text-white/40 uppercase tracking-widest">
                        <span>Satisfait ou Remboursé</span>
                        <span>•</span>
                        <span>Livraison Gratuite</span>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default ProductPage;
