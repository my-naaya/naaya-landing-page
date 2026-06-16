"use client";

import React, { useState } from "react";
import GuestGuard, { useGuest } from "@/components/auth/GuestGuard";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { consumeInvitationAction } from "@/actions/invitations";
import { storage } from "@/lib/firebase";
import { ref, uploadBytes } from "firebase/storage";
import { Mic, Square, RotateCcw, CheckCircle, Send, AlertCircle, Sparkles, Clock, Heart } from 'lucide-react';
import { toast } from "sonner";

type UXStatus = "ready" | "recording" | "review" | "sending" | "sendError" | "sent";

function GuestStudioContent() {
    const { token, guestName, currentUser } = useGuest();
    const [status, setStatus] = useState<UXStatus>("ready");
    
    const {
        isRecording,
        recordingDuration,
        audioUrl,
        audioBlob,
        audioExt,
        startRecording,
        stopRecording,
        resetRecording,
        formatDuration,
        cleanup
    } = useAudioRecorder();

    const handleStart = async () => {
        const started = await startRecording();
        if (started) setStatus("recording");
    };

    const handleStop = () => {
        stopRecording();
        setStatus("review");
    };

    const handleReset = () => {
        resetRecording();
        setStatus("ready");
    };

    const handleFinalize = async () => {
        if (!currentUser) {
            toast.error("Session expirée. Veuillez rafraîchir la page.");
            return;
        }

        if (!audioBlob) {
            toast.error("Aucun audio à envoyer.");
            return;
        }

        setStatus("sending");

        try {
            const idToken = await currentUser.getIdToken(true); // Forcer le rafraîchissement
            
            // Upload audioBlob vers Firebase Storage (Idempotent car le chemin dépend du token)
            const audioRef = ref(storage, `guest_audio/${token}${audioExt}`);
            await uploadBytes(audioRef, audioBlob);

            const result = await consumeInvitationAction(token, idToken);

            if (!result.success) {
                toast.error(result.error || "Impossible de finaliser l'enregistrement.");
                setStatus("sendError");
                return;
            }

            setStatus("sent");
            cleanup();
        } catch (err) {
            console.error("[GuestStudio] Erreur lors de l'envoi :", err);
            toast.error("Une erreur est survenue lors de l'envoi.");
            setStatus("sendError");
        }
    };

    if (status === "sent") {
        return (
            <div className="flex flex-col items-center justify-center min-h-[75vh] px-4 py-8 w-full max-w-xl mx-auto animate-in fade-in zoom-in-95 duration-500">
                {/* Bloc 1 : Confirmation Claire */}
                <div className="w-full bg-gradient-to-br from-[#0F0F23]/80 to-[#15152c]/80 backdrop-blur-md rounded-3xl p-6 mb-6 border border-green-500/20 shadow-2xl relative overflow-hidden text-center">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-emerald-400"></div>
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 mx-auto mb-4 border border-green-500/30">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-quicksand font-bold text-white mb-2 tracking-tight">
                        {guestName ? `Merci ${guestName} ! 🎉` : "Histoire bien reçue ! 🎉"}
                    </h1>
                    <p className="text-white/80 text-base leading-relaxed">
                        Votre enregistrement a été correctement transmis. Tout est prêt pour la magie de la transmission !
                    </p>
                </div>

                {/* Bloc 2 : Ce qu'il se passe ensuite */}
                <div className="w-full bg-[#0F0F23]/60 backdrop-blur-md rounded-3xl p-6 mb-6 border border-white/5 shadow-xl flex gap-4 items-start text-left hover:border-white/10 transition-all duration-300">
                    <div className="w-10 h-10 rounded-xl bg-naaya-terracotta/20 flex items-center justify-center text-naaya-terracotta flex-shrink-0 border border-naaya-terracotta/30">
                        <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-quicksand font-bold text-white mb-1">
                            Et ensuite ?
                        </h2>
                        <p className="text-white/70 text-sm leading-relaxed">
                            L'histoire sera envoyée directement sur la boîte à histoires de l'enfant lors de sa prochaine connexion internet. Il pourra l'écouter et la réécouter à volonté !
                        </p>
                    </div>
                </div>

                {/* Bloc 3 : Réassurance conservation */}
                <div className="w-full bg-[#0F0F23]/60 backdrop-blur-md rounded-3xl p-6 mb-6 border border-white/5 shadow-xl flex gap-4 items-start text-left hover:border-white/10 transition-all duration-300">
                    <div className="w-10 h-10 rounded-xl bg-[#f6deae]/20 flex items-center justify-center text-[#f6deae] flex-shrink-0 border border-[#f6deae]/30">
                        <Clock className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-quicksand font-bold text-white mb-1">
                            En toute sécurité
                        </h2>
                        <p className="text-white/70 text-sm leading-relaxed">
                            Afin de respecter votre vie privée, votre fichier audio est conservé en toute sécurité pendant 30 jours maximum pour permettre la synchronisation, puis il est supprimé automatiquement et définitivement.
                        </p>
                    </div>
                </div>

                {/* Bloc 4 : Gratitude voix & transmission */}
                <div className="w-full bg-gradient-to-br from-naaya-terracotta/10 to-transparent backdrop-blur-md rounded-3xl p-6 mb-8 border border-naaya-terracotta/20 shadow-xl flex gap-4 items-start text-left hover:border-naaya-terracotta/30 transition-all duration-300">
                    <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-400 flex-shrink-0 border border-red-500/30">
                        <Heart className="w-5 h-5 fill-current" />
                    </div>
                    <div>
                        <h2 className="text-lg font-quicksand font-bold text-white mb-1">
                            Merci pour ce cadeau
                        </h2>
                        <p className="text-white/70 text-sm leading-relaxed">
                            Partager sa voix, c'est transmettre des émotions et de doux souvenirs. Merci d'offrir ce moment magique qui réchauffera le cœur de l'enfant à chaque écoute.
                        </p>
                    </div>
                </div>

                {/* Bouton ou message de fermeture */}
                <div className="text-white/40 text-xs font-medium tracking-wide">
                    Vous pouvez maintenant fermer cet onglet en toute sécurité.
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center h-full p-4 w-full max-w-2xl mx-auto">
            
            {/* Bandeau de contexte */}
            <div className="w-full bg-[#0F0F23]/80 backdrop-blur-md rounded-3xl p-6 md:p-8 mb-10 border border-white/10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-naaya-terracotta to-naaya-yellow"></div>
                <div className="text-center mb-8 relative z-10">
                    <h1 className="font-quicksand text-3xl md:text-4xl font-bold text-white mb-3">
                        {guestName ? `Bonjour ${guestName} ! 👋` : "Bonjour ! 👋"}
                    </h1>
                    <p className="text-white/70 text-lg">
                        Prêt·e à raconter une belle histoire ? L'enfant l'écoutera directement sur sa boîte à histoires naaya.
                    </p>
                </div>
                
                {/* 3 Étapes visuelles */}
                <div className="flex items-center justify-center gap-2 md:gap-4 text-sm font-bold text-white/60 relative z-10">
                    <span className={`px-4 py-2 rounded-xl transition-colors ${status === "ready" || status === "recording" ? "bg-white/10 text-white" : ""}`}>
                        🎙️ Enregistrer
                    </span>
                    <span>→</span>
                    <span className={`px-4 py-2 rounded-xl transition-colors ${status === "review" ? "bg-white/10 text-white" : ""}`}>
                        👂 Écouter
                    </span>
                    <span>→</span>
                    <span className={`px-4 py-2 rounded-xl transition-colors ${status === "sending" || status === "sendError" ? "bg-white/10 text-white" : ""}`}>
                        ✅ Envoyer
                    </span>
                </div>
            </div>

            {/* Zone interactive */}
            <div className="w-full">
                
                {/* ETAT READY */}
                {status === "ready" && (
                    <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <button
                            onClick={handleStart}
                            className="group relative w-32 h-32 rounded-full bg-naaya-terracotta flex items-center justify-center shadow-[0_0_40px_rgba(233,78,22,0.3)] hover:shadow-[0_0_60px_rgba(233,78,22,0.5)] hover:scale-105 active:scale-95 transition-all duration-300"
                            aria-label="Démarrer l'enregistrement"
                        >
                            <Mic className="w-12 h-12 text-white" />
                            <div className="absolute inset-0 rounded-full border-2 border-white/20 group-hover:scale-110 transition-transform duration-500 opacity-0 group-hover:opacity-100"></div>
                        </button>
                        <p className="mt-8 text-white/50 font-bold tracking-widest uppercase text-sm">
                            Appuyez pour démarrer
                        </p>
                    </div>
                )}

                {/* ETAT RECORDING */}
                {status === "recording" && (
                    <div className="flex flex-col items-center animate-in fade-in zoom-in-95 duration-300">
                        <div className="font-mono text-6xl font-black text-white mb-12 tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                            {formatDuration(recordingDuration)}
                        </div>
                        
                        <div className="relative mb-12 flex items-center justify-center">
                            {/* Visualiseur simplifié */}
                            <div className="flex gap-2 items-center justify-center h-16 w-64">
                                {[...Array(8)].map((_, i) => (
                                    <div 
                                        key={i} 
                                        className="w-2 bg-naaya-terracotta rounded-full animate-pulse"
                                        style={{ 
                                            height: `${Math.random() * 100 + 20}%`, 
                                            animationDelay: `${i * 100}ms`,
                                            animationDuration: '600ms'
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleStop}
                            className="w-20 h-20 rounded-2xl bg-red-500 text-white flex items-center justify-center shadow-lg shadow-red-500/30 hover:bg-red-400 active:scale-95 transition-all duration-200"
                            aria-label="Arrêter l'enregistrement"
                        >
                            <Square className="w-8 h-8 fill-current" />
                        </button>
                    </div>
                )}

                {/* ETAT REVIEW & ERREUR D'ENVOI */}
                {(status === "review" || status === "sendError") && audioUrl && (
                    <div className="flex flex-col items-center bg-[#0F0F23] rounded-3xl p-8 border border-white/5 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {status === "sendError" && (
                            <div className="w-full bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6 flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <div className="text-sm">
                                    Une erreur est survenue lors de l'envoi. Veuillez réessayer. 
                                    Si le problème persiste, vous pouvez télécharger l'audio et nous contacter.
                                </div>
                            </div>
                        )}

                        <div className="w-full mb-8">
                            <div className="flex justify-between text-white/50 text-sm mb-2 font-mono px-2">
                                <span>Aperçu</span>
                                <span>{formatDuration(recordingDuration)}</span>
                            </div>
                            <audio src={audioUrl} controls className="w-full h-12 rounded-full custom-audio" />
                        </div>

                        <div className="flex flex-col sm:flex-row w-full gap-4">
                            <button
                                onClick={handleReset}
                                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold transition-all active:scale-95 border border-white/5"
                            >
                                <RotateCcw className="w-5 h-5" />
                                Recommencer
                            </button>
                            <button
                                onClick={handleFinalize}
                                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-bold transition-all shadow-[0_0_20px_rgba(233,78,22,0.3)] active:scale-95"
                            >
                                <Send className="w-5 h-5" />
                                Envoyer
                            </button>
                        </div>
                    </div>
                )}

                {/* ETAT SENDING */}
                {status === "sending" && (
                    <div className="flex flex-col items-center justify-center py-12 animate-in fade-in">
                        <div className="relative w-24 h-24 flex items-center justify-center mb-6">
                            <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-naaya-terracotta border-t-transparent rounded-full animate-spin"></div>
                            <Send className="w-8 h-8 text-naaya-terracotta animate-pulse" />
                        </div>
                        <h2 className="text-2xl font-quicksand font-bold text-white mb-2">Transmission en cours...</h2>
                        <p className="text-white/50">Veuillez patienter quelques instants</p>
                    </div>
                )}

            </div>

            {/* Custom Styles pour l'audio player natif sur fond sombre */}
            <style dangerouslySetInnerHTML={{__html: `
                .custom-audio::-webkit-media-controls-panel {
                    background-color: rgba(255,255,255,0.1);
                }
                .custom-audio::-webkit-media-controls-current-time-display,
                .custom-audio::-webkit-media-controls-time-remaining-display {
                    color: white;
                }
                .custom-audio::-webkit-media-controls-play-button,
                .custom-audio::-webkit-media-controls-mute-button {
                    filter: invert(1);
                }
            `}} />
        </div>
    );
}

export default function StudioGuestPage() {
    return (
        <div className="min-h-screen bg-[#1a281f] text-white font-sans selection:bg-naaya-terracotta/30 flex flex-col relative overflow-hidden">
            {/* Effet lumineux de fond */}
            <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-naaya-terracotta/10 rounded-full blur-[120px] pointer-events-none"></div>
            
            {/* Header minimal */}
            <header className="relative z-10 w-full p-6 flex items-center gap-3 opacity-80">
                <div className="w-8 h-8 text-naaya-terracotta">
                    <svg fill="currentColor" viewBox="0 0 48 48">
                        <path d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z" />
                    </svg>
                </div>
                <span className="font-quicksand font-bold text-xl tracking-tight">naaya</span>
                <span className="w-1 h-1 rounded-full bg-white/30"></span>
                <span className="text-white/50 text-sm font-medium tracking-wide">Studio Invité</span>
            </header>

            {/* Contenu protégé par le garde */}
            <main className="flex-1 relative z-10 flex flex-col">
                <GuestGuard>
                    <GuestStudioContent />
                </GuestGuard>
            </main>
        </div>
    );
}
