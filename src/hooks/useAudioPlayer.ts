"use client";

// =============================================
// Hook — useAudioPlayer
// =============================================
// Gère la lecture audio (play/pause, progression, durée)
// pour un lecteur audio dans l'application Naaya.
//
// Usage :
//   const { isPlaying, progress, currentTime, duration, play, pause, toggle, seek } =
//       useAudioPlayer(audioUrl);
//
// Retourne les états et actions du lecteur audio.
// =============================================

import { useState, useEffect, useRef, useCallback } from "react";

interface UseAudioPlayerReturn {
    /** Vrai si l'audio est en cours de lecture */
    isPlaying: boolean;
    /** Temps de lecture actuel en secondes */
    currentTime: number;
    /** Durée totale de l'audio en secondes (0 si non encore chargé) */
    duration: number;
    /** Progression de 0 à 100 (%) */
    progress: number;
    /** Lance la lecture */
    play: () => void;
    /** Met en pause */
    pause: () => void;
    /** Bascule play/pause */
    toggle: () => void;
    /**
     * Se déplace à un point précis dans l'audio.
     * @param time - Temps en secondes
     */
    seek: (time: number) => void;
}

/**
 * Hook pour gérer un lecteur audio.
 * @param audioUrl - URL du fichier audio à jouer (null pour désactiver)
 */
export function useAudioPlayer(audioUrl: string | null): UseAudioPlayerReturn {
    // Référence vers l'élément HTMLAudioElement (invisible, géré par le code)
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [progress, setProgress] = useState(0);

    // Créer ou mettre à jour l'élément audio quand l'URL change
    useEffect(() => {
        if (!audioUrl) {
            // Pas d'URL → on réinitialise
            setIsPlaying(false);
            setCurrentTime(0);
            setDuration(0);
            setProgress(0);
            return;
        }

        // Créer un nouvel élément audio
        const audio = new Audio(audioUrl);
        audioRef.current = audio;

        // Quand les métadonnées sont chargées → on connaît la durée
        const handleLoadedMetadata = () => {
            setDuration(audio.duration);
        };

        // Mise à jour de la progression à chaque frame
        const handleTimeUpdate = () => {
            setCurrentTime(audio.currentTime);
            if (audio.duration > 0) {
                setProgress((audio.currentTime / audio.duration) * 100);
            }
        };

        // Quand l'audio se termine naturellement
        const handleEnded = () => {
            setIsPlaying(false);
            setCurrentTime(0);
            setProgress(0);
        };

        // Abonnement aux événements de l'élément audio
        audio.addEventListener("loadedmetadata", handleLoadedMetadata);
        audio.addEventListener("timeupdate", handleTimeUpdate);
        audio.addEventListener("ended", handleEnded);

        // Nettoyage : supprimer les listeners et arrêter l'audio
        return () => {
            audio.pause();
            audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
            audio.removeEventListener("timeupdate", handleTimeUpdate);
            audio.removeEventListener("ended", handleEnded);
        };
    }, [audioUrl]);

    // Action : lancer la lecture
    const play = useCallback(() => {
        audioRef.current?.play();
        setIsPlaying(true);
    }, []);

    // Action : mettre en pause
    const pause = useCallback(() => {
        audioRef.current?.pause();
        setIsPlaying(false);
    }, []);

    // Action : basculer play/pause
    const toggle = useCallback(() => {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    }, [isPlaying, play, pause]);

    // Action : se déplacer dans l'audio
    const seek = useCallback((time: number) => {
        if (audioRef.current) {
            audioRef.current.currentTime = time;
            setCurrentTime(time);
            if (audioRef.current.duration > 0) {
                setProgress((time / audioRef.current.duration) * 100);
            }
        }
    }, []);

    return { isPlaying, currentTime, duration, progress, play, pause, toggle, seek };
}

export default useAudioPlayer;
