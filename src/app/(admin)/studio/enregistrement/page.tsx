"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { generateAudioAndSendEmail, fetchPreviewAudioBlob } from "@/services/audioService";
import {
    Play,
    Pause,
    ChevronDown,
    Mic,
    Square,
    RotateCcw,
    Download,
    Volume2,
    VolumeX,
    Send,
    CheckCircle,
    Music,
    Sparkles,
    Headphones,
    Loader2,
} from 'lucide-react';
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import AuthGuard from "@/components/auth/AuthGuard";
import { getStudioStoryContext } from "@/lib/studioStorage";
import { getAudioThemeByCulture, getAllAudioThemes, AudioTheme } from "@/config/audioThemes";
import { NaayaAudioMixer } from "@/lib/audioMixer";
import VoiceConsentCheckbox from "@/components/studio/VoiceConsentCheckbox";

export default function RecordingStudioPage() {
    const router = useRouter();
    const [storyText, setStoryText] = useState("");
    
    const {
        isRecording,
        recordingDuration: recordingTime,
        audioUrl,
        audioExt,
        startRecording,
        stopRecording,
        resetRecording,
        formatDuration: formatTime,
        cleanup
    } = useAudioRecorder();

    const [recipientEmail, setRecipientEmail] = useState("");
    const [recipientName, setRecipientName] = useState("");
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const [aiAudioUrl, setAiAudioUrl] = useState<string | null>(null);
    const [showElevenLabsPanel, setShowElevenLabsPanel] = useState(false);
    const [hasVoiceConsent, setHasVoiceConsent] = useState(false);

    // Métadonnées culturelles naaya
    const [selectedCulture, setSelectedCulture] = useState("Afrique");
    const [selectedTheme, setSelectedTheme] = useState("Amitié & partage");
    const [childName, setChildName] = useState("Mon enfant");

    // Mixeur audio immersif (Inspiré de Pipecat)
    const [activeTheme, setActiveTheme] = useState<AudioTheme>(getAudioThemeByCulture("Afrique"));
    const [musicVolume, setMusicVolume] = useState<number>(0.18);
    const [isMixingPreview, setIsMixingPreview] = useState(false);
    const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
    const [previewWavUrl, setPreviewWavUrl] = useState<string | null>(null);
    const mixerRef = useRef<NaayaAudioMixer | null>(null);

    // Configuration statique pour le visualiseur audio
    const VISUALIZER_BARS = [
        { height: 24, delay: 100 }, { height: 14, delay: 300 },
        { height: 32, delay: 0 }, { height: 18, delay: 200 },
        { height: 28, delay: 400 }, { height: 12, delay: 150 },
        { height: 35, delay: 350 }, { height: 20, delay: 50 },
        { height: 26, delay: 250 }, { height: 16, delay: 450 },
        { height: 30, delay: 120 }, { height: 22, delay: 320 },
        { height: 10, delay: 20 }, { height: 34, delay: 220 },
        { height: 18, delay: 420 }, { height: 25, delay: 170 },
        { height: 14, delay: 370 }, { height: 31, delay: 70 },
        { height: 19, delay: 270 }, { height: 27, delay: 470 },
        { height: 11, delay: 180 }, { height: 33, delay: 380 },
        { height: 21, delay: 80 }, { height: 29, delay: 280 }
    ];

    const prompteurRef = useRef<HTMLDivElement>(null);
    const [isAutoScrolling, setIsAutoScrolling] = useState(false);
    const scrollIntervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const context = getStudioStoryContext();
        if (context.storyText && context.storyText.trim()) {
            setTimeout(() => {
                setStoryText(context.storyText);
                setSelectedCulture(context.selectedCulture);
                setSelectedTheme(context.selectedTheme);
                setChildName(context.childName);
                const theme = getAudioThemeByCulture(context.selectedCulture);
                setActiveTheme(theme);
                setMusicVolume(theme.recommendedVolume);
            }, 0);
        } else {
            router.push("/studio");
        }
    }, [router]);

    useEffect(() => {
        return () => {
            if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
            cleanup();
            if (mixerRef.current) {
                mixerRef.current.cleanup();
                mixerRef.current = null;
            }
            if (previewWavUrl) {
                URL.revokeObjectURL(previewWavUrl);
            }
        };
    }, [cleanup, previewWavUrl]);

    // Ajustement dynamique du volume musical dans le mixeur Pipecat
    const handleVolumeChange = (newVolume: number) => {
        setMusicVolume(newVolume);
        if (mixerRef.current) {
            mixerRef.current.setMusicVolume(newVolume);
        }
    };

    // Changement de l'univers culturel sonore
    const handleThemeChange = (themeId: string) => {
        const theme = getAudioThemeByCulture(themeId);
        setActiveTheme(theme);
        setMusicVolume(theme.recommendedVolume);
        // Réinitialiser le mixeur pour charger la nouvelle piste au prochain clic
        if (mixerRef.current) {
            mixerRef.current.stop();
            mixerRef.current = null;
        }
        setIsPreviewPlaying(false);
        if (previewWavUrl) {
            URL.revokeObjectURL(previewWavUrl);
            setPreviewWavUrl(null);
        }
    };

    // Déclenchement de la pré-écoute immersive (Voix Lily + Nappe sonore avec ducking)
    const handleToggleImmersivePreview = async () => {
        if (!storyText.trim()) return;

        // Si la lecture est en cours, mettre en pause
        if (isPreviewPlaying && mixerRef.current) {
            mixerRef.current.pause();
            setIsPreviewPlaying(false);
            return;
        }

        // Si le mixeur est déjà instancié et chargé
        if (mixerRef.current && !isMixingPreview) {
            mixerRef.current.play(() => setIsPreviewPlaying(false));
            setIsPreviewPlaying(true);
            return;
        }

        // Chargement initial du mixage (Pipeline inspiré de Pipecat)
        setIsMixingPreview(true);
        try {
            toast.loading("Orchestration de la voix et de l'ambiance sonore...");
            
            // 1. Récupération de l'audio vocal ElevenLabs (Lily)
            const voiceBlob = await fetchPreviewAudioBlob(storyText);
            const voiceUrl = URL.createObjectURL(voiceBlob);

            // 2. Initialisation du mixeur Pipecat avec le ducking configuré
            const mixer = new NaayaAudioMixer({ musicVolume });
            await mixer.loadTracks({
                voiceUrl,
                musicUrl: activeTheme.audioPath,
            });

            mixerRef.current = mixer;

            // 3. Rendu hors-ligne instantané pour téléchargement direct
            const wavBlob = await mixer.exportMixedWavBlob();
            if (wavBlob) {
                const url = URL.createObjectURL(wavBlob);
                setPreviewWavUrl(url);
            }

            toast.dismiss();
            toast.success(`✨ Ambiance ${activeTheme.cultureName} prête !`);

            // 4. Lancement de la lecture
            mixer.play(() => setIsPreviewPlaying(false));
            setIsPreviewPlaying(true);
        } catch (error: any) {
            toast.dismiss();
            toast.error(error.message || "Erreur lors de l'orchestration audio.");
            console.error("[AudioMixer] Erreur :", error);
        } finally {
            setIsMixingPreview(false);
        }
    };

    const handleRecordToggle = async () => {
        if (isRecording) {
            stopRecording();
        } else {
            if (!hasVoiceConsent) {
                toast.error("Veuillez cocher le consentement RGPD pour l'enregistrement vocal.");
                return;
            }
            // Mettre en pause la pré-écoute si elle tournait
            if (mixerRef.current && isPreviewPlaying) {
                mixerRef.current.pause();
                setIsPreviewPlaying(false);
            }
            await startRecording();
        }
    };

    const toggleAutoScroll = () => {
        if (isAutoScrolling) {
            if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
            setIsAutoScrolling(false);
        } else {
            setIsAutoScrolling(true);
            scrollIntervalRef.current = setInterval(() => {
                if (prompteurRef.current) prompteurRef.current.scrollTop += 1;
            }, 50);
        }
    };

    const downloadLabel = `Télécharger (${audioExt})`;

    const handleGenerateWithAI = async () => {
        if (!recipientEmail.trim() || !recipientName.trim()) {
            toast.error("Veuillez entrer le prénom et l'email du destinataire.");
            return;
        }
        if (!storyText.trim()) {
            toast.error("Le texte de l'histoire est vide.");
            return;
        }
        setIsGeneratingAI(true);
        setAiAudioUrl(null);
        try {
            toast.loading("Génération en cours... (ElevenLabs → Firebase → Email)");
            const result = await generateAudioAndSendEmail({
                storyText,
                recipientEmail: recipientEmail.trim(),
                recipientName: recipientName.trim(),
                storyTitle: `Conte naaya pour ${childName} (${selectedCulture})`,
                culture: selectedCulture,
            });
            setAiAudioUrl(result.audioUrl);
            toast.dismiss();
            toast.success(`✅ Audio envoyé à ${recipientEmail} !`);
        } catch (error: any) {
            toast.dismiss();
            toast.error(error.message || "Une erreur est survenue.");
            console.error("[ElevenLabs pipeline] Erreur:", error);
        } finally {
            setIsGeneratingAI(false);
        }
    };

    const allThemes = getAllAudioThemes();

    return (
        <AuthGuard>
            <div className="flex-grow flex flex-col items-center justify-center relative w-full h-full pb-32 pt-6 px-4 bg-naaya-cream text-slate-900 overflow-hidden font-display">
            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(255, 255, 255, 0.1); border-radius: 20px; }
            `}</style>

            {/* Éléments de fond décoratifs */}
            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-naaya-terracotta rounded-full blur-[128px]"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#1a281f] rounded-full blur-[128px]"></div>
            </div>

            <div className="w-full max-w-5xl h-[calc(100vh-250px)] flex flex-col p-4 md:p-6 z-10 gap-4">

                {/* En-tête avec navigation & défilement auto */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-3 border-b border-stone-200/50 pb-3">
                    <div>
                        <span className="text-naaya-terracotta text-xs font-bold tracking-widest uppercase mb-1 block">Phase 2 · naaya Studio</span>
                        <h1 className="text-xl md:text-3xl font-black text-slate-900 tracking-tight">Le studio d&apos;enregistrement</h1>
                        <p className="text-slate-500 text-xs md:text-sm mt-0.5">Donnez vie à l&apos;histoire de {childName} avec la voix et l&apos;ambiance du monde.</p>
                    </div>

                    <div className="flex gap-2 items-center flex-wrap">
                        <button
                            onClick={toggleAutoScroll}
                            className={`px-3 py-1.5 flex items-center gap-1.5 rounded-lg border text-xs font-medium transition-all ${isAutoScrolling ? 'border-naaya-terracotta ring-1 ring-naaya-terracotta bg-white text-naaya-terracotta' : 'border-slate-300 bg-white text-slate-700 hover:text-naaya-terracotta/70'}`}
                        >
                            {isAutoScrolling ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                            Défilement auto
                        </button>
                    </div>
                </div>

                {/* Bandeau d'Orchestration Audio Pipecat & Habillage Sonore */}
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-naaya-terracotta/20 p-3 md:p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="size-10 rounded-xl bg-naaya-cream flex items-center justify-center text-xl shrink-0 border border-naaya-yellow/40">
                            {activeTheme.emoji}
                        </div>
                        <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold uppercase tracking-wider text-naaya-terracotta">Habillage Sonore</span>
                                <span className="text-[10px] bg-naaya-terracotta/10 text-naaya-terracotta px-2 py-0.5 rounded-full font-semibold">Voix Lily + Nappe</span>
                            </div>
                            <span className="text-sm font-black text-slate-900">{activeTheme.title}</span>
                            <span className="text-[11px] text-slate-500 hidden sm:inline">{activeTheme.description}</span>
                        </div>
                    </div>

                    {/* Sélecteur d'ambiance et curseur de volume */}
                    <div className="flex items-center gap-3 w-full md:w-auto justify-end flex-wrap">
                        {/* Sélecteur de région */}
                        <div className="relative">
                            <select
                                value={activeTheme.id}
                                onChange={(e) => handleThemeChange(e.target.value)}
                                className="text-xs font-medium bg-naaya-cream/60 border border-stone-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-naaya-terracotta text-slate-800 cursor-pointer"
                            >
                                {allThemes.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.emoji} {t.cultureName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Réglage du volume d'ambiance (Ducking) */}
                        <div className="flex items-center gap-1.5 bg-naaya-cream/40 border border-stone-200/80 px-2 py-1 rounded-xl">
                            {musicVolume > 0 ? (
                                <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                            ) : (
                                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                            )}
                            <input
                                type="range"
                                min="0"
                                max="0.30"
                                step="0.02"
                                value={musicVolume}
                                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                                className="w-16 accent-naaya-terracotta cursor-pointer h-1.5"
                                title={`Volume d'ambiance : ${Math.round(musicVolume * 100 * 3.3)}%`}
                            />
                            <span className="text-[10px] text-slate-500 font-mono w-7 text-right">
                                {Math.round(musicVolume * 100 * 3.3)}%
                            </span>
                        </div>

                        {/* Bouton Pré-écoute immersive (Voix + Musique) */}
                        <button
                            type="button"
                            onClick={handleToggleImmersivePreview}
                            disabled={isMixingPreview}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95 ${
                                isPreviewPlaying
                                    ? "bg-slate-900 text-white hover:bg-slate-800"
                                    : "bg-naaya-terracotta text-white hover:bg-naaya-terracotta/90"
                            }`}
                        >
                            {isMixingPreview ? (
                                <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    <span>Mixage...</span>
                                </>
                            ) : isPreviewPlaying ? (
                                <>
                                    <Pause className="w-3.5 h-3.5" />
                                    <span>Pause</span>
                                </>
                            ) : (
                                <>
                                    <Headphones className="w-3.5 h-3.5" />
                                    <span>Pré-écoute</span>
                                </>
                            )}
                        </button>

                        {/* Bouton de téléchargement du mixage pour la boîte naaya */}
                        {previewWavUrl && (
                            <a
                                href={previewWavUrl}
                                download={`naaya_${childName.toLowerCase().replace(/\s+/g, '_')}_${activeTheme.id}.wav`}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1a281f] text-white text-xs font-bold hover:bg-[#1a281f]/90 transition-all shadow-xs active:scale-95"
                                title="Télécharger le fichier audio mixé pour la conteuse naaya"
                            >
                                <Download className="w-3.5 h-3.5 text-naaya-yellow" />
                                <span>Conte naaya (.wav)</span>
                            </a>
                        )}
                    </div>
                </div>

                {/* Zone du Prompteur */}
                <div className="flex-1 relative rounded-xl overflow-hidden shadow-2xl ring-1 ring-black/5">
                    <div ref={prompteurRef} className="absolute inset-0 bg-[#1a281f] flex flex-col items-center py-16 px-6 md:px-12 overflow-y-auto custom-scrollbar scroll-smooth">
                        <div className="max-w-3xl text-center space-y-10 animate-fade-in-up">
                            {storyText.split('\n\n').filter(p => p.trim() !== '').map((paragraph, index) => (
                                <p key={index} className="font-quicksand text-2xl md:text-3xl lg:text-[36px] leading-relaxed text-[#fffce8] drop-shadow-sm font-medium">
                                    {paragraph.replace(/\*\*/g, '')}
                                </p>
                            ))}
                        </div>

                        {/* Indicateur de Scroll */}
                        <div className="mt-16 animate-bounce text-[#fffce8]/30">
                            <ChevronDown className="w-7 h-7" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Console d'enregistrement (Fixée en bas) */}
            <footer className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 py-3 px-4 md:px-8 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

                    {/* Section Chronomètre */}
                    <div className="flex items-center gap-3 min-w-[130px]">
                        <div className="relative size-10 flex items-center justify-center">
                            <svg className="transform -rotate-90 w-full h-full">
                                <circle className="text-slate-100" cx="20" cy="20" fill="transparent" r="16" stroke="currentColor" strokeWidth="3"></circle>
                                {isRecording && (
                                    <circle className="text-naaya-terracotta transition-all duration-1000" cx="20" cy="20" fill="transparent" r="20" stroke="currentColor" strokeDasharray="125.6" strokeDashoffset={125.6 - ((recordingTime % 60) / 60) * 125.6} strokeWidth="3"></circle>
                                )}
                            </svg>
                            {isRecording && <span className="absolute w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-medium text-slate-500 tracking-wider">
                                {isRecording ? "Enregistrement" : "Chrono"}
                            </span>
                            <span className="text-base font-bold text-slate-900 font-mono">{formatTime(recordingTime)}</span>
                        </div>
                    </div>

                    {/* Visualiseur d'ondes audio */}
                    <div className="flex-1 flex flex-col items-center justify-center gap-1 w-full max-w-sm">
                        <div className={`flex items-center justify-center gap-[4px] h-10 w-full transition-opacity duration-500 ${isRecording ? 'opacity-80' : 'opacity-20'}`}>
                            {VISUALIZER_BARS.map((bar, i) => (
                                <div
                                    key={i}
                                    className={`w-1.5 bg-naaya-terracotta rounded-full ${isRecording ? 'animate-pulse' : ''}`}
                                    style={{ height: isRecording ? `${bar.height * 0.8}px` : '4px', animationDelay: `${bar.delay}ms` }}
                                ></div>
                            ))}
                        </div>
                    </div>

                    {/* Boutons d'Action Micro parent */}
                    <div className="flex items-center gap-4 min-w-[180px] justify-end">
                        {!audioUrl || isRecording ? (
                            <button onClick={handleRecordToggle} className="flex flex-col items-center justify-center gap-1 group">
                                <div className={`size-14 rounded-full transition-colors shadow-lg flex items-center justify-center cursor-pointer group-active:scale-95 ${isRecording ? 'bg-red-600 shadow-red-600/25' : 'bg-naaya-terracotta hover:bg-naaya-terracotta/90 shadow-naaya-terracotta/25'}`}>
                                    {isRecording
                                        ? <Square className="text-white w-6 h-6 animate-pulse" />
                                        : <Mic className="text-white w-6 h-6" />
                                    }
                                </div>
                                <span className={`text-[10px] font-bold tracking-wider ${isRecording ? 'text-red-600' : 'text-naaya-terracotta'}`}>
                                    {isRecording ? 'Arrêter' : 'Enregistrer ma voix'}
                                </span>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={resetRecording}
                                    className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-stone-200 hover:bg-stone-50 text-slate-600 text-xs font-medium transition-colors"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Recommencer
                                </button>
                                <a
                                    href={audioUrl}
                                    download={`naaya_voix_parent${audioExt}`}
                                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-medium shadow-md transition-transform active:scale-95 text-xs"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    {downloadLabel}
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Consentement Biométrique RGPD Art. 9 pour l'enregistrement vocal */}
                    <div className="w-full">
                        <VoiceConsentCheckbox
                            checked={hasVoiceConsent}
                            onChange={setHasVoiceConsent}
                            disabled={isRecording}
                        />
                    </div>

                    {/* Panneau ElevenLabs & Envoi Email (accordéon) */}
                    <div className="w-full mt-2 border-t border-slate-100 pt-2">
                        <button
                            type="button"
                            onClick={() => setShowElevenLabsPanel(!showElevenLabsPanel)}
                            className="flex items-center justify-between text-xs font-bold text-naaya-terracotta hover:text-naaya-terracotta/80 transition-colors w-full"
                        >
                            <span className="flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5" />
                                Générer l&apos;histoire complète par email (Voix Lily + {activeTheme.cultureName})
                            </span>
                            <span>{showElevenLabsPanel ? "▲" : "▼"}</span>
                        </button>

                        {showElevenLabsPanel && (
                            <div className="mt-3 p-3 bg-naaya-cream/60 rounded-xl border border-naaya-terracotta/20 flex flex-col md:flex-row gap-3 items-end">
                                <div className="flex flex-col gap-1 flex-1 w-full">
                                    <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">Prénom du destinataire</label>
                                    <input
                                        type="text"
                                        placeholder="Ex : Léo"
                                        value={recipientName}
                                        onChange={(e) => setRecipientName(e.target.value)}
                                        disabled={isGeneratingAI}
                                        className="px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-50"
                                    />
                                </div>
                                <div className="flex flex-col gap-1 flex-1 w-full">
                                    <label className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">Email destinataire</label>
                                    <input
                                        type="email"
                                        placeholder="Ex : parent@exemple.com"
                                        value={recipientEmail}
                                        onChange={(e) => setRecipientEmail(e.target.value)}
                                        disabled={isGeneratingAI}
                                        className="px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-50"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={handleGenerateWithAI}
                                    disabled={isGeneratingAI || !storyText.trim()}
                                    className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white text-xs font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap w-full md:w-auto"
                                >
                                    {isGeneratingAI ? (
                                        <>
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            Génération...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-3.5 h-3.5" />
                                            Générer &amp; Envoyer
                                        </>
                                    )}
                                </button>

                                {aiAudioUrl && (
                                    <a
                                        href={aiAudioUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-medium hover:bg-green-100 transition-colors whitespace-nowrap w-full md:w-auto"
                                    >
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        Écouter l&apos;audio
                                    </a>
                                )}
                            </div>
                        )}
                    </div>

                </div>
            </footer>
        </div>
        </AuthGuard>
    );
}
