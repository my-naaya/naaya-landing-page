"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, Sparkles, Globe, Compass, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface RegionTheme {
    pillActive: string;
    pillDot: string;
    cardBorder: string;
    eyebrowText: string;
    badgeBg: string;
    audioBoxBg: string;
    playBtn: string;
    progressBar: string;
    quoteBg: string;
    linkText: string;
}

interface Region {
    id: string;
    name: string;
    flag: string;
    storyTitle: string;
    ambiance: string;
    quote: string;
    audioSrc: string;
    theme: RegionTheme;
}

const regions: Region[] = [
    {
        id: "afrique",
        name: "Afrique",
        flag: "🌍",
        storyTitle: "La Légende du Baobab Sacré",
        ambiance: "Kora enveloppante, djembé feutré et souffle chaud de la savane",
        quote: "« Sous les branches du grand baobab, chaque conte est une graine de sagesse semée dans le cœur des enfants. »",
        audioSrc: "/audio/ambiances/afrique.m4a",
        theme: {
            pillActive: "bg-naaya-coral-700 text-white border-naaya-coral-900 shadow-md shadow-naaya-coral-500/25 scale-105",
            pillDot: "bg-naaya-yellow-300",
            cardBorder: "border-naaya-coral-200 shadow-naaya-coral-500/10",
            eyebrowText: "text-naaya-coral-900",
            badgeBg: "bg-naaya-coral-100 border-naaya-coral-200 text-naaya-coral-900",
            audioBoxBg: "bg-naaya-coral-100/65 border-naaya-coral-200",
            playBtn: "bg-naaya-coral-500 hover:bg-naaya-coral-700 text-white shadow-naaya-coral-500/30",
            progressBar: "bg-naaya-coral-500",
            quoteBg: "bg-naaya-coral-100/45 border-naaya-coral-200",
            linkText: "text-naaya-coral-700 hover:text-naaya-coral-900",
        }
    },
    {
        id: "caraibes",
        name: "Caraïbes",
        flag: "🏝️",
        storyTitle: "Le Chant du Colibri Doré",
        ambiance: "Clapotis cristallin, flûte des îles et murmures de la mer turquoise",
        quote: "« Là où la mer embrasse la terre, les histoires flottent comme des pétales portés par l'alizé. »",
        audioSrc: "/audio/ambiances/caraibes.m4a",
        theme: {
            pillActive: "bg-naaya-cyan-900 text-white border-naaya-cyan-900 shadow-md shadow-naaya-cyan-500/25 scale-105",
            pillDot: "bg-naaya-yellow-300",
            cardBorder: "border-naaya-cyan-200 shadow-naaya-cyan-500/10",
            eyebrowText: "text-naaya-cyan-900",
            badgeBg: "bg-naaya-cyan-100 border-naaya-cyan-200 text-naaya-cyan-900",
            audioBoxBg: "bg-naaya-cyan-100/65 border-naaya-cyan-200",
            playBtn: "bg-naaya-cyan-700 hover:bg-naaya-cyan-900 text-white shadow-naaya-cyan-500/30",
            progressBar: "bg-naaya-cyan-500",
            quoteBg: "bg-naaya-cyan-100/45 border-naaya-cyan-200",
            linkText: "text-naaya-cyan-900 hover:text-naaya-cyan-700",
        }
    },
    {
        id: "asie",
        name: "Asie",
        flag: "🏮",
        storyTitle: "Le Cerf-Volant du Mont Céleste",
        ambiance: "Cordes soyeuses de guzheng et vent doux dans les forêts de bambous",
        quote: "« La patience d'un enfant ressemble à la pousse du bambou : silencieuse le jour, majestueuse demain. »",
        audioSrc: "/audio/ambiances/asie.m4a",
        theme: {
            pillActive: "bg-naaya-pink-900 text-white border-naaya-pink-900 shadow-md shadow-naaya-pink-500/25 scale-105",
            pillDot: "bg-naaya-yellow-300",
            cardBorder: "border-naaya-pink-200 shadow-naaya-pink-500/10",
            eyebrowText: "text-naaya-pink-900",
            badgeBg: "bg-naaya-pink-100 border-naaya-pink-200 text-naaya-pink-900",
            audioBoxBg: "bg-naaya-pink-100/70 border-naaya-pink-200",
            playBtn: "bg-naaya-pink-700 hover:bg-naaya-pink-900 text-white shadow-naaya-pink-500/30",
            progressBar: "bg-naaya-pink-500",
            quoteBg: "bg-naaya-pink-100/50 border-naaya-pink-200",
            linkText: "text-naaya-pink-900 hover:text-naaya-pink-700",
        }
    },
    {
        id: "ameriques",
        name: "Amériques",
        flag: "🦅",
        storyTitle: "Le Grand Esprit de la Forêt Émeraude",
        ambiance: "Flûte andine, échos des cascades et frémissements de la canopée",
        quote: "« Écoute le souffle du vent dans les arbres géants : il raconte le temps où les bêtes parlaient aux étoiles. »",
        audioSrc: "/audio/ambiances/ameriques.m4a",
        theme: {
            pillActive: "bg-naaya-emerald-900 text-white border-naaya-emerald-900 shadow-md shadow-naaya-emerald-500/25 scale-105",
            pillDot: "bg-naaya-yellow-300",
            cardBorder: "border-naaya-emerald-200 shadow-naaya-emerald-500/10",
            eyebrowText: "text-naaya-emerald-900",
            badgeBg: "bg-naaya-emerald-100 border-naaya-emerald-200 text-naaya-emerald-900",
            audioBoxBg: "bg-naaya-emerald-100/60 border-naaya-emerald-200",
            playBtn: "bg-naaya-emerald-700 hover:bg-naaya-emerald-900 text-white shadow-naaya-emerald-500/30",
            progressBar: "bg-naaya-emerald-500",
            quoteBg: "bg-naaya-emerald-100/45 border-naaya-emerald-200",
            linkText: "text-naaya-emerald-900 hover:text-naaya-emerald-700",
        }
    },
    {
        id: "europe",
        name: "Europe",
        flag: "🏰",
        storyTitle: "Le Mystère de la Forêt Enchantée",
        ambiance: "Harpe celtique feutrée, violon mélancolique et cloches lointaines",
        quote: "« Au détour des sentiers moussus dorment les secrets des anciens contes de fées et de chevalerie. »",
        audioSrc: "/audio/ambiances/europe.m4a",
        theme: {
            pillActive: "bg-naaya-blue-700 text-white border-naaya-blue-900 shadow-md shadow-naaya-blue-500/25 scale-105",
            pillDot: "bg-naaya-yellow-300",
            cardBorder: "border-naaya-blue-200 shadow-naaya-blue-500/10",
            eyebrowText: "text-naaya-blue-900",
            badgeBg: "bg-naaya-blue-100 border-naaya-blue-200 text-naaya-blue-900",
            audioBoxBg: "bg-naaya-blue-100/65 border-naaya-blue-200",
            playBtn: "bg-naaya-blue-500 hover:bg-naaya-blue-700 text-white shadow-naaya-blue-500/30",
            progressBar: "bg-naaya-blue-500",
            quoteBg: "bg-naaya-blue-100/45 border-naaya-blue-200",
            linkText: "text-naaya-blue-700 hover:text-naaya-blue-900",
        }
    },
    {
        id: "oceanie",
        name: "Océanie",
        flag: "🌺",
        storyTitle: "La Pirogue des Navigateurs Célestes",
        ambiance: "Roulis des vagues australes et chants d'oiseaux tropicaux du Pacifique",
        quote: "« Guide ta pirogue en regardant les constellations : l'océan est une route tracée par les ancêtres. »",
        audioSrc: "/audio/ambiances/oceanie.m4a",
        theme: {
            pillActive: "bg-naaya-yellow-300 text-naaya-dark border-naaya-yellow-700 shadow-md shadow-naaya-yellow-500/25 scale-105",
            pillDot: "bg-naaya-coral-700",
            cardBorder: "border-naaya-yellow-300 shadow-naaya-yellow-500/15",
            eyebrowText: "text-naaya-dark",
            badgeBg: "bg-naaya-yellow-200 border-naaya-yellow-400 text-naaya-dark",
            audioBoxBg: "bg-naaya-yellow-100 border-naaya-yellow-300",
            playBtn: "bg-naaya-yellow-500 hover:bg-naaya-yellow-400 text-naaya-dark shadow-naaya-yellow-700/25",
            progressBar: "bg-naaya-yellow-900",
            quoteBg: "bg-naaya-yellow-100/80 border-naaya-yellow-300",
            linkText: "text-naaya-dark hover:text-naaya-coral-700",
        }
    }
];

export default function WorldExplorer() {
    const [selectedRegionId, setSelectedRegionId] = useState<string>("afrique");
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [progress, setProgress] = useState<number>(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const activeRegion = regions.find(r => r.id === selectedRegionId) || regions[0];

    // Quand on change de région, on réinitialise l'audio
    const handleSelectRegion = (id: string) => {
        if (id === selectedRegionId) {
            togglePlay();
            return;
        }
        setSelectedRegionId(id);
        setIsPlaying(false);
        setProgress(0);
    };

    // Gestion Lecture / Pause
    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
        } else {
            audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
        }
    };

    // Suivi de progression de l'audio
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateProgress = () => {
            if (audio.duration) {
                setProgress((audio.currentTime / audio.duration) * 100);
            }
        };

        const handleEnded = () => {
            setIsPlaying(false);
            setProgress(0);
        };

        audio.addEventListener('timeupdate', updateProgress);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('timeupdate', updateProgress);
            audio.removeEventListener('ended', handleEnded);
        };
    }, [selectedRegionId]);

    // Arrêt si l'utilisateur quitte le composant
    useEffect(() => {
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
            }
        };
    }, []);

    return (
        <section id="explorer" className="scroll-mt-20 md:scroll-mt-24 py-16 md:py-24 bg-naaya-cream border-b border-naaya-border relative overflow-hidden">
            {/* Audio masqué */}
            <audio 
                ref={audioRef} 
                src={activeRegion.audioSrc} 
                preload="none"
            />

            <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
                
                {/* ── En-tête de section narrative ── */}
                <div className="text-left md:text-center max-w-3xl mx-auto mb-10 md:mb-14">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-naaya-coral-100 border border-naaya-coral-200 text-naaya-coral-900 text-xs md:text-sm font-bold uppercase tracking-wider mb-4 font-heading">
                        <Compass className="w-4 h-4 text-naaya-coral-700" />
                        <span>Acte 2 · Le Voyage des Continents</span>
                    </div>

                    <h2 className="text-[clamp(1.85rem,5vw,3rem)] font-extrabold text-naaya-dark leading-tight mb-4 font-heading">
                        Faites voyager vos enfants <br className="hidden sm:inline" />
                        <span className="text-naaya-terracotta">aux quatre coins du monde</span>
                    </h2>

                    <p className="text-base sm:text-lg text-naaya-dark/80 leading-relaxed max-w-2xl mx-auto font-light sm:font-normal">
                        Chaque culture possède ses trésors, ses instruments et ses sagesses. Choisissez une escale et écoutez un extrait de son atmosphère sonore immersive.
                    </p>
                </div>

                {/* ── Sélecteur tactile des 6 régions par univers coloré ── */}
                <div className="flex items-center justify-start md:justify-center gap-2.5 pb-4 md:pb-6 overflow-x-auto no-scrollbar scroll-smooth">
                    {regions.map((region) => {
                        const isSelected = region.id === selectedRegionId;
                        return (
                            <button
                                key={region.id}
                                onClick={() => handleSelectRegion(region.id)}
                                className={`flex items-center gap-2 px-4 py-2.5 md:px-5 md:py-3 rounded-full text-xs md:text-sm font-bold font-heading transition-all whitespace-nowrap min-h-[48px] shrink-0 border ${
                                    isSelected
                                        ? region.theme.pillActive
                                        : "bg-white text-naaya-dark border-naaya-border hover:border-naaya-terracotta hover:text-naaya-terracotta-dark hover:bg-naaya-yellow-100/60"
                                }`}
                                aria-label={`Écouter l'ambiance de la région ${region.name}`}
                                aria-pressed={isSelected}
                            >
                                <span className="text-base md:text-lg">{region.flag}</span>
                                <span>{region.name}</span>
                                {isSelected && isPlaying && (
                                    <span className={`w-2 h-2 rounded-full ${region.theme.pillDot} animate-pulse ml-1`} />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* ── Carte d'Écoute Sensorielle Active ── */}
                <div className={`mt-6 md:mt-8 max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-8 md:p-10 border ${activeRegion.theme.cardBorder} shadow-xl relative overflow-hidden transition-colors duration-300`}>
                    
                    {/* Ruban décoratif supérieur */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-naaya-border">
                        <div>
                            <span className={`text-xs font-bold ${activeRegion.theme.eyebrowText} uppercase tracking-wider block font-heading`}>
                                Escale sonore en cours
                            </span>
                            <h3 className="text-2xl sm:text-3xl font-extrabold text-naaya-dark font-heading mt-1 flex items-center gap-2">
                                <span>{activeRegion.flag}</span>
                                <span>{activeRegion.storyTitle}</span>
                            </h3>
                        </div>

                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold shrink-0 ${activeRegion.theme.badgeBg}`}>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Audio immersif sans écran</span>
                        </div>
                    </div>

                    {/* Ambiance et citation poétique */}
                    <div className="py-6 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        
                        {/* Contrôle audio principal */}
                        <div className={`md:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl border text-center transition-colors duration-300 ${activeRegion.theme.audioBoxBg}`}>
                            <button
                                onClick={togglePlay}
                                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer ${activeRegion.theme.playBtn}`}
                                aria-label={isPlaying ? "Mettre en pause l'extrait sonore" : "Écouter l'extrait sonore"}
                            >
                                {isPlaying ? (
                                    <Pause className="w-7 h-7 sm:w-8 sm:h-8 fill-current" />
                                ) : (
                                    <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
                                )}
                            </button>
                            <span className="text-xs font-bold text-naaya-dark/80 mt-3 font-heading uppercase tracking-wider">
                                {isPlaying ? "Lecture en cours" : "Cliquer pour écouter"}
                            </span>

                            {/* Barre de progression miniature */}
                            <div className="w-full bg-naaya-neutral-200 h-1.5 rounded-full mt-3 overflow-hidden">
                                <div 
                                    className={`${activeRegion.theme.progressBar} h-full transition-all duration-200`}
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>

                        {/* Descriptif d'ambiance et citation */}
                        <div className="md:col-span-8 space-y-4">
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-naaya-muted font-heading">
                                    Ambiance sonore
                                </h4>
                                <p className="text-base sm:text-lg font-semibold text-naaya-dark mt-0.5">
                                    {activeRegion.ambiance}
                                </p>
                            </div>

                            <blockquote className={`p-5 rounded-2xl border shadow-xs text-sm sm:text-base italic font-light text-naaya-dark leading-relaxed transition-colors duration-300 ${activeRegion.theme.quoteBg}`}>
                                {activeRegion.quote}
                            </blockquote>
                        </div>

                    </div>

                    {/* Pied de carte avec lien doux vers le Studio */}
                    <div className="pt-6 border-t border-naaya-border flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-xs text-naaya-muted font-normal">
                            <Sparkles className="w-4 h-4 text-naaya-terracotta-dark shrink-0" />
                            <span>Contes enregistrés avec des comédiens professionnels et des instruments traditionnels.</span>
                        </div>

                        <Link
                            href="/studio"
                            className={`inline-flex items-center gap-2 text-xs md:text-sm font-bold font-heading group ${activeRegion.theme.linkText}`}
                        >
                            <span>Créer une histoire dans cet univers</span>
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>

                </div>

            </div>
        </section>
    );
}
