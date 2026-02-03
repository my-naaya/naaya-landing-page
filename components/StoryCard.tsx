import React, { useState } from 'react';
import { Story } from '../data/stories';
import { IconPlay } from './Icons';

interface StoryCardProps {
    story: Story;
    onPlayPreview?: (storyId: string) => void;
    isPlaying?: boolean;
}

const StoryCard: React.FC<StoryCardProps> = ({ story, onPlayPreview, isPlaying = false }) => {
    const [imageError, setImageError] = useState(false);

    // Icône d'âge selon la tranche
    const getAgeIcon = (ageRange: string) => {
        switch (ageRange) {
            case '2-4': return '👶';
            case '5-6': return '🧒';
            case '7-8': return '👦';
            default: return '🎧';
        }
    };

    // Badge prioritaire (un seul par carte)
    const getPrimaryBadge = () => {
        if (story.isPopular) {
            return { label: 'Populaire', color: 'bg-naaya-terracotta text-white', icon: '🔥' };
        }
        if (story.isNew) {
            return { label: 'Nouveau', color: 'bg-naaya-green text-white', icon: '✨' };
        }
        if (story.isRecommended) {
            return { label: `Recommandé ${story.ageRange} ans`, color: 'bg-naaya-sage text-white', icon: '⭐' };
        }
        return null;
    };

    const badge = getPrimaryBadge();

    return (
        <div className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-naaya-cream/20 flex flex-col">
            {/* Image de couverture */}
            <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-naaya-cream/30 to-naaya-sage/20">
                {!imageError ? (
                    <img
                        src={story.coverImage}
                        alt={story.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">
                        🎧
                    </div>
                )}

                {/* Gradient overlay en bas pour lisibilité */}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent"></div>

                {/* Badge (top-right) */}
                {badge && (
                    <div className={`absolute top-3 right-3 ${badge.color} text-xs font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1`}>
                        <span>{badge.icon}</span>
                        <span>{badge.label}</span>
                    </div>
                )}

                {/* Drapeau pays (bottom-left) */}
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 shadow-md">
                    <span className="text-base">{story.countryFlag}</span>
                    <span className="text-naaya-dark/80">{story.countryName}</span>
                </div>
            </div>

            {/* Contenu */}
            <div className="p-5 flex flex-col flex-grow">
                {/* Titre */}
                <h3 className="text-lg font-bold text-naaya-dark mb-2 line-clamp-2 flex items-start gap-2 group-hover:text-naaya-terracotta transition-colors font-heading">
                    <span className="text-xl flex-shrink-0">🎧</span>
                    <span>{story.title}</span>
                </h3>

                {/* Métadonnées (âge + durée) */}
                <div className="flex items-center gap-3 text-sm text-naaya-dark/60 mb-4">
                    <span className="flex items-center gap-1">
                        <span className="text-base">{getAgeIcon(story.ageRange)}</span>
                        <span className="font-medium">{story.ageRange} ans</span>
                    </span>
                    <span className="text-naaya-dark/30">•</span>
                    <span className="flex items-center gap-1">
                        <span>⏱️</span>
                        <span>{story.duration} min</span>
                    </span>
                </div>

                {/* Spacer pour pousser le bas */}
                <div className="flex-grow"></div>

                {/* Bouton Play Preview */}
                <button
                    onClick={() => onPlayPreview?.(story.id)}
                    className={`w-full mb-3 py-2.5 px-4 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2 font-heading ${isPlaying
                        ? 'bg-naaya-terracotta text-white shadow-lg animate-pulse'
                        : 'bg-naaya-dark/5 text-naaya-dark hover:bg-naaya-dark/10 border border-naaya-dark/10'
                        }`}
                >
                    {isPlaying ? (
                        <>
                            <span className="text-lg">⏸</span>
                            <span>En écoute...</span>
                        </>
                    ) : (
                        <>
                            <IconPlay className="w-4 h-4" />
                            <span>Écouter un extrait</span>
                        </>
                    )}
                </button>

                {/* Prix + CTA Achat */}
                <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-naaya-green">
                        {story.price.toFixed(2)} €
                    </span>
                    <button
                        onClick={() => alert(`Ajout de "${story.title}" au panier (fonctionnalité à venir)`)}
                        className="bg-naaya-terracotta text-white px-5 py-2 rounded-xl font-bold text-sm hover:bg-naaya-terracotta-light hover:shadow-lg transition-all transform hover:scale-105 flex items-center gap-1 font-heading"
                    >
                        <span>+</span>
                        <span className="hidden sm:inline">Ajouter</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StoryCard;
