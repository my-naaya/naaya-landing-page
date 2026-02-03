import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { products } from '../data/products';
import { stories, getUniqueCountries } from '../data/stories';
import StoryCard from '../components/StoryCard';
import { IconSparkles, IconCheck, IconShield, IconTruck } from '../components/Icons';

const ShopPage: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // État des filtres
    const [selectedAge, setSelectedAge] = useState<string>('all');
    const [selectedCountry, setSelectedCountry] = useState<string>('all');
    const [playingStoryId, setPlayingStoryId] = useState<string | null>(null);

    // Récupérer la boîte Naaya (produit principal)
    const naayaBox = products.find(p => p.id === '1');

    // Filtrage des histoires
    const filteredStories = stories.filter(story => {
        const ageMatch = selectedAge === 'all' || story.ageRange === selectedAge;
        const countryMatch = selectedCountry === 'all' || story.country === selectedCountry;
        return ageMatch && countryMatch;
    });

    // Gestion de la lecture audio (un seul extrait à la fois)
    const handlePlayPreview = (storyId: string) => {
        if (playingStoryId === storyId) {
            setPlayingStoryId(null);
            // TODO: Arrêter l'audio réel
        } else {
            setPlayingStoryId(storyId);
            // TODO: Lancer l'audio réel
            // Simuler arrêt automatique après 30 secondes
            setTimeout(() => setPlayingStoryId(null), 30000);
        }
    };

    // Réinitialiser les filtres
    const resetFilters = () => {
        setSelectedAge('all');
        setSelectedCountry('all');
    };

    const hasActiveFilters = selectedAge !== 'all' || selectedCountry !== 'all';
    const countries = getUniqueCountries();

    return (
        <div className="bg-naaya-cream min-h-screen">

            {/* ========================================
          SECTION 1: HERO BOÎTE À HISTOIRES NAAYA
          Layout Horizontal: Image Gauche | Contenu Droit
      ======================================== */}
            <section className="bg-gradient-to-b from-white to-naaya-cream/50 py-12 md:py-20">
                <div className="max-w-7xl mx-auto px-4 md:px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">

                        {/* Colonne Gauche : Visuel Produit (Desktop: gauche, Mobile: au-dessus) */}
                        <div className="order-1 lg:order-1">
                            {naayaBox && (
                                <div className="relative">
                                    <div className="aspect-square bg-white rounded-3xl overflow-hidden shadow-2xl border border-naaya-cream/20">
                                        <img
                                            src={naayaBox.images[0]}
                                            alt={naayaBox.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    {naayaBox.isNew && (
                                        <div className="absolute top-6 left-6 bg-naaya-terracotta text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg">
                                            ✨ Nouveauté
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Colonne Droite : Contenu (Desktop: droit, Mobile: en dessous) */}
                        <div className="order-2 lg:order-2">
                            {/* Badge Produit Phare */}
                            <div className="mb-4">
                                <span className="inline-block bg-naaya-green/10 text-naaya-green text-xs font-bold px-4 py-2 rounded-full">
                                    ⭐ Produit Phare
                                </span>
                            </div>

                            {/* Titre */}
                            <h1 className="text-4xl md:text-5xl font-bold text-naaya-dark font-heading mb-4 leading-tight">
                                La Boîte à Histoires naaya
                            </h1>

                            {/* Sous-titre bénéfice */}
                            <p className="text-xl text-naaya-dark/70 mb-6">
                                Éveillez l'imaginaire de votre enfant, <strong>sans écran ni ondes</strong>
                            </p>

                            {/* Prix */}
                            <div className="mb-6">
                                <span className="text-5xl font-bold text-naaya-dark">79,00 €</span>
                                <p className="text-sm text-naaya-dark/50 mt-1">TVA incluse • Livraison offerte dès 50€</p>
                            </div>

                            {/* Bénéfices clés (liste à puces) */}
                            <ul className="space-y-3 mb-8">
                                <li className="flex items-start gap-3">
                                    <span className="text-2xl flex-shrink-0">🛡️</span>
                                    <div>
                                        <p className="font-semibold text-naaya-dark">Sans écran ni ondes</p>
                                        <p className="text-sm text-naaya-dark/60">Mode avion automatique pour protéger votre enfant</p>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-2xl flex-shrink-0">📚</span>
                                    <div>
                                        <p className="font-semibold text-naaya-dark">20+ histoires incluses</p>
                                        <p className="text-sm text-naaya-dark/60">Des heures d'écoute dès la première utilisation</p>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-2xl flex-shrink-0">🌍</span>
                                    <div>
                                        <p className="font-semibold text-naaya-dark">Contes du monde entier</p>
                                        <p className="text-sm text-naaya-dark/60">Célébrez la diversité culturelle avec votre enfant</p>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="text-2xl flex-shrink-0">🔋</span>
                                    <div>
                                        <p className="font-semibold text-naaya-dark">8h d'autonomie</p>
                                        <p className="text-sm text-naaya-dark/60">Parfait pour les trajets et plusieurs jours d'utilisation</p>
                                    </div>
                                </li>
                            </ul>

                            {/* CTA Principal */}
                            {naayaBox && (
                                <Link
                                    to={`/produit/${naayaBox.slug}`}
                                    className="inline-flex items-center gap-3 bg-naaya-terracotta text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-naaya-terracotta-light hover:shadow-[0_0_30px_rgba(233,78,22,0.4)] transition-all transform hover:-translate-y-1 mb-6 font-heading"
                                >
                                    <IconSparkles className="w-6 h-6" />
                                    <span>Découvrir la boîte Naaya</span>
                                    <span className="text-2xl">→</span>
                                </Link>
                            )}


                        </div>
                    </div>

                    {/* Réassurance - Centrée sur desktop, alignée à gauche sur mobile */}
                    <div className="grid grid-cols-3 gap-4 md:gap-8 pt-8 mt-8 border-t border-naaya-dark/10 max-w-3xl mx-auto">
                        <div className="text-left md:text-center">
                            <IconTruck className="w-6 h-6 text-naaya-green md:mx-auto mb-2" />
                            <p className="text-xs font-medium text-naaya-dark/70">Livraison offerte<br />dès 50€</p>
                        </div>
                        <div className="text-left md:text-center">
                            <IconShield className="w-6 h-6 text-naaya-green md:mx-auto mb-2" />
                            <p className="text-xs font-medium text-naaya-dark/70">Garantie<br />2 ans</p>
                        </div>
                        <div className="text-left md:text-center">
                            <IconCheck className="w-6 h-6 text-naaya-green md:mx-auto mb-2" />
                            <p className="text-xs font-medium text-naaya-dark/70">Satisfait ou<br />remboursé</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ========================================
          SECTION 2: BIBLIOTHÈQUE D'HISTOIRES AUDIO
          Carousel Auto-défilant (Droite → Gauche)
      ======================================== */}
            <section className="py-16 md:py-24">
                <div className="max-w-7xl mx-auto px-4 md:px-6">

                    {/* Header Section */}
                    <div className="text-left md:text-center mb-12">
                        <h2 className="text-3xl md:text-5xl font-bold text-naaya-dark font-heading mb-4">
                            Explorez notre bibliothèque d'histoires
                        </h2>
                        <p className="text-lg md:text-xl text-naaya-dark/60 mb-4">
                            Des contes du monde entier, adaptés à chaque âge
                        </p>
                        <div className="inline-block bg-naaya-sage/10 text-naaya-dark px-4 py-2 rounded-full font-semibold">
                            📚 {stories.length} histoires disponibles
                        </div>
                    </div>

                    {/* Zone de Filtres */}
                    <div className="bg-white rounded-2xl shadow-md p-6 mb-10">
                        <div className="flex flex-col md:flex-row gap-6">

                            {/* Filtre Âge */}
                            <div className="flex-1">
                                <label className="block text-sm font-semibold text-naaya-dark mb-3">
                                    Âge de l'enfant
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => setSelectedAge('all')}
                                        className={`px-4 py-2 rounded-full font-medium text-sm transition-all ${selectedAge === 'all'
                                            ? 'bg-naaya-terracotta text-white shadow-md'
                                            : 'bg-naaya-cream text-naaya-dark hover:bg-naaya-cream/70'
                                            }`}
                                    >
                                        Tous
                                    </button>
                                    <button
                                        onClick={() => setSelectedAge('2-4')}
                                        className={`px-4 py-2 rounded-full font-medium text-sm transition-all flex items-center gap-1 ${selectedAge === '2-4'
                                            ? 'bg-naaya-terracotta text-white shadow-md'
                                            : 'bg-naaya-cream text-naaya-dark hover:bg-naaya-cream/70'
                                            }`}
                                    >
                                        <span>👶</span>
                                        <span>2-4 ans</span>
                                    </button>
                                    <button
                                        onClick={() => setSelectedAge('5-6')}
                                        className={`px-4 py-2 rounded-full font-medium text-sm transition-all flex items-center gap-1 ${selectedAge === '5-6'
                                            ? 'bg-naaya-terracotta text-white shadow-md'
                                            : 'bg-naaya-cream text-naaya-dark hover:bg-naaya-cream/70'
                                            }`}
                                    >
                                        <span>🧒</span>
                                        <span>5-6 ans</span>
                                    </button>
                                    <button
                                        onClick={() => setSelectedAge('7-8')}
                                        className={`px-4 py-2 rounded-full font-medium text-sm transition-all flex items-center gap-1 ${selectedAge === '7-8'
                                            ? 'bg-naaya-terracotta text-white shadow-md'
                                            : 'bg-naaya-cream text-naaya-dark hover:bg-naaya-cream/70'
                                            }`}
                                    >
                                        <span>👦</span>
                                        <span>7-8 ans</span>
                                    </button>
                                </div>
                            </div>

                            {/* Filtre Pays */}
                            <div className="flex-1">
                                <label className="block text-sm font-semibold text-naaya-dark mb-3">
                                    Pays d'origine
                                </label>
                                <select
                                    value={selectedCountry}
                                    onChange={(e) => setSelectedCountry(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border-2 border-naaya-cream bg-white text-naaya-dark font-medium focus:border-naaya-terracotta focus:outline-none transition-colors"
                                >
                                    <option value="all">🌍 Tous les pays</option>
                                    {countries.map(country => (
                                        <option key={country.code} value={country.code}>
                                            {country.flag} {country.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Feedback filtres actifs */}
                        {hasActiveFilters && (
                            <div className="mt-4 flex items-center justify-between bg-naaya-sage/10 px-4 py-3 rounded-xl">
                                <p className="text-sm text-naaya-dark">
                                    <strong>{filteredStories.length}</strong> histoire{filteredStories.length > 1 ? 's' : ''} trouvée{filteredStories.length > 1 ? 's' : ''}
                                    {selectedAge !== 'all' && <> pour <strong>{selectedAge} ans</strong></>}
                                    {selectedCountry !== 'all' && <>, <strong>{countries.find(c => c.code === selectedCountry)?.name}</strong></>}
                                </p>
                                <button
                                    onClick={resetFilters}
                                    className="text-sm text-naaya-terracotta font-semibold hover:underline"
                                >
                                    Réinitialiser
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Carousel Auto-défilant d'Histoires */}
                    {filteredStories.length > 0 ? (
                        <div className="relative overflow-hidden">
                            {/* Conteneur du carousel avec animation */}
                            <div
                                className="flex gap-6 animate-scroll-left hover:pause-animation"
                                style={{
                                    width: `${filteredStories.length * 320}px`, // 300px card + 20px gap
                                }}
                            >
                                {/* Dupliquer les cartes pour effet infini */}
                                {[...filteredStories, ...filteredStories].map((story, index) => (
                                    <div
                                        key={`${story.id}-${index}`}
                                        className="flex-shrink-0 w-[300px]"
                                    >
                                        <StoryCard
                                            story={story}
                                            onPlayPreview={handlePlayPreview}
                                            isPlaying={playingStoryId === story.id}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Gradients latéraux pour effet de fondu */}
                            <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-naaya-cream to-transparent pointer-events-none"></div>
                            <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-naaya-cream to-transparent pointer-events-none"></div>
                        </div>
                    ) : (
                        /* État Aucun Résultat */
                        <div className="text-center py-16">
                            <div className="text-6xl mb-4">🔍</div>
                            <h3 className="text-2xl font-bold text-naaya-dark mb-3 font-heading">
                                Aucune histoire ne correspond à ces critères
                            </h3>
                            <p className="text-naaya-dark/60 mb-6">
                                Essayez de retirer un filtre ou découvrez nos histoires pour d'autres âges.
                            </p>
                            <button
                                onClick={resetFilters}
                                className="bg-naaya-terracotta text-white px-6 py-3 rounded-xl font-bold hover:bg-naaya-terracotta-light transition-all font-heading"
                            >
                                Voir toutes les histoires
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Styles CSS pour l'animation du carousel */}
            <style>{`
        @keyframes scroll-left {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-scroll-left {
          animation: scroll-left 40s linear infinite;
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

export default ShopPage;
