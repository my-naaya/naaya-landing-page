"use client";

import React, { useState, useRef, useEffect } from 'react';

// Définition des propriétés (props) acceptées par le lecteur audio
interface AudioPlayerProps {
    src?: string;          // Lien vers le fichier audio (URL ou chemin local)
    title?: string;        // Titre de l'histoire/musique
    storyteller?: string;  // Nom du conteur ou de la catégorie
}

export default function AudioPlayer({
    src = "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Stories%2FHistoire-naaya.mp3?alt=media&token=eb0790cc-6801-4c56-8a7b-7fe56c394a9e", // Un extrait de conte naaya réel
    title = "Le Voyage de naaya",
    storyteller = "Conteuse naaya — Extrait audio"
}: AudioPlayerProps) {
    // ----------------------------------------------------
    // ÉTATS DE NOTRE LECTEUR AUDIO (REACT STATES)
    // ----------------------------------------------------
    const [isPlaying, setIsPlaying] = useState(false);     // Est-ce qu'on joue l'audio ?
    const [currentTime, setCurrentTime] = useState(0);     // Temps actuel (en secondes)
    const [duration, setDuration] = useState(0);           // Durée totale (en secondes)
    const [isMuted, setIsMuted] = useState(false);         // Mode muet activé ?

    // Référence vers l'élément <audio> du navigateur pour le contrôler en Javascript
    const audioRef = useRef<HTMLAudioElement>(null);
    // Référence vers la barre de progression pour calculer la position des clics
    const progressBarRef = useRef<HTMLDivElement>(null);

    // ----------------------------------------------------
    // GESTION DU CYCLE DE VIE DE L'AUDIO (EFFECTS)
    // ----------------------------------------------------
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        // Met à jour la durée une fois que les métadonnées de l'audio sont chargées
        const handleLoadedMetadata = () => {
            setDuration(audio.duration);
        };

        // Met à jour le temps actuel pendant que la lecture progresse
        const handleTimeUpdate = () => {
            setCurrentTime(audio.currentTime);
        };

        // Quand l'audio se termine, on remet l'état de lecture à "Pause" et le temps à 0
        const handleEnded = () => {
            setIsPlaying(false);
            setCurrentTime(0);
        };

        // Attachement des écouteurs d'événements à l'élément audio
        audio.addEventListener('loadedmetadata', handleLoadedMetadata);
        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('ended', handleEnded);

        // Nettoyage des écouteurs d'événements à la désinstallation du composant (bonne pratique éco-conçue)
        return () => {
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('ended', handleEnded);
        };
    }, []);

    // ----------------------------------------------------
    // ACTIONS & INTERACTIONS
    // ----------------------------------------------------

    // Lance ou met en pause l'audio
    const togglePlay = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
        } else {
            audio.play().catch(error => {
                console.log("Lecture audio bloquée ou échouée :", error);
            });
            setIsPlaying(true);
        }
    };

    // Formate le temps en secondes au format "Minutes:Secondes" (ex: 03:24)
    const formatTime = (timeInSeconds: number) => {
        if (isNaN(timeInSeconds)) return "0:00";
        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = Math.floor(timeInSeconds % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    // Calcule le pourcentage de progression pour remplir la barre visuelle
    const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

    // Gère le clic ou le toucher (touch) sur la barre de progression pour naviguer dans l'audio
    const handleProgressChange = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
        const audio = audioRef.current;
        const bar = progressBarRef.current;
        if (!audio || !bar || duration === 0) return;

        // Récupère les coordonnées de la barre de progression à l'écran
        const rect = bar.getBoundingClientRect();
        let clientX = 0;

        // Détecte si c'est un événement tactile (mobile) ou un clic de souris
        if ('touches' in e) {
            clientX = e.touches[0].clientX;
        } else {
            clientX = e.clientX;
        }

        // Calcule le ratio de la position cliquée par rapport à la largeur totale de la barre
        const clickX = clientX - rect.left;
        const width = rect.width;
        let percentage = clickX / width;

        // Empêche de dépasser les limites (0% et 100%)
        if (percentage < 0) percentage = 0;
        if (percentage > 1) percentage = 1;

        // Modifie la position de lecture dans l'élément audio natif
        audio.currentTime = percentage * duration;
        setCurrentTime(audio.currentTime);
    };

    // Active ou désactive le son (muet)
    const toggleMute = () => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.muted = !isMuted;
        setIsMuted(!isMuted);
    };

    return (
        <div className="w-full max-w-lg mx-auto bg-naaya-cream rounded-3xl p-6 border-2 border-naaya-green/10 shadow-[0_10px_30px_rgba(26,40,31,0.04)] text-naaya-dark flex flex-col gap-5 select-none relative overflow-hidden">
            {/* Element audio HTML5 masqué sous le capot */}
            <audio 
                ref={audioRef} 
                src={src} 
                preload="metadata"
            />

            {/* Indicateur d'ambiance : s'anime doucement uniquement quand l'audio est en cours */}
            <div className="absolute top-4 right-5 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full bg-naaya-terracotta inline-block ${isPlaying ? 'animate-soft-pulse' : 'opacity-40'}`}></span>
                <span className="text-xs uppercase font-bold tracking-wider text-naaya-dark/60">Extrait</span>
            </div>

            {/* Infos du titre de l'audio */}
            <div className="flex flex-col gap-1 pr-12">
                <span className="text-xs font-bold uppercase tracking-wider text-naaya-terracotta font-heading">
                    {storyteller}
                </span>
                <h3 className="text-xl md:text-2xl font-extrabold text-naaya-green leading-snug">
                    {title}
                </h3>
            </div>

            {/* LECTEUR AUDIO PRINCIPAL */}
            <div className="flex items-center gap-4">
                
                {/* BOUTON LECTURE / PAUSE (Touch-friendly : 56px de diamètre pour mobile) */}
                <button
                    onClick={togglePlay}
                    className="w-14 h-14 rounded-full bg-naaya-green hover:bg-naaya-green/90 text-naaya-cream flex items-center justify-center transition-all duration-200 shadow-md hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-naaya-terracotta focus:ring-offset-2 cursor-pointer flex-shrink-0"
                    aria-label={isPlaying ? "Mettre en pause" : "Lancer la lecture"}
                >
                    {isPlaying ? (
                        // Icône Pause
                        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <rect x="6" y="4" width="4" height="16" rx="1" />
                            <rect x="14" y="4" width="4" height="16" rx="1" />
                        </svg>
                    ) : (
                        // Icône Play
                        <svg className="w-6 h-6 fill-current translate-x-0.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    )}
                </button>

                {/* Section de la barre de progression et du temps */}
                <div className="flex-1 flex flex-col gap-2">
                    
                    {/* Temps écoulé / temps restant */}
                    <div className="flex justify-between text-xs font-semibold opacity-80 font-mono">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>

                    {/* Zone interactive de la barre de progression (Hauteur augmentée à 24px pour le mobile) */}
                    <div 
                        ref={progressBarRef}
                        onClick={handleProgressChange}
                        onTouchStart={handleProgressChange}
                        className="w-full h-6 flex items-center cursor-pointer group focus:outline-none"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={duration}
                        aria-valuenow={currentTime}
                        aria-label="Progression de l'audio"
                    >
                        {/* Barre de fond */}
                        <div className="w-full h-2 bg-naaya-green/10 rounded-full overflow-hidden relative group-hover:h-3 transition-all duration-150">
                            {/* Remplissage de progression (Couleur Terracotta vibrante) */}
                            <div 
                                className="h-full bg-naaya-terracotta rounded-full transition-all duration-75"
                                style={{ width: `${progressPercentage}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* BOUTON MODE MUET (Touch-friendly : 44px de diamètre pour mobile) */}
                <button
                    onClick={toggleMute}
                    className="w-11 h-11 rounded-full hover:bg-naaya-green/5 text-naaya-green flex items-center justify-center transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-naaya-terracotta cursor-pointer flex-shrink-0"
                    aria-label={isMuted ? "Activer le son" : "Désactiver le son"}
                >
                    {isMuted ? (
                        // Icône Sourdine (Mute)
                        <svg className="w-5 h-5 stroke-current fill-none stroke-[2]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
                        </svg>
                    ) : (
                        // Icône Son activé (Volume)
                        <svg className="w-5 h-5 stroke-current fill-none stroke-[2]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Note de bas de page éco-conçue */}
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-naaya-green/60 pt-2 border-t border-naaya-green/5">
                <svg className="w-3.5 h-3.5 fill-none stroke-current stroke-[2]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
                <span>Lecteur léger, conçu sans ondes et sans surcharge de bande passante.</span>
            </div>
        </div>
    );
}
