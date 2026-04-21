"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { generateAudioAndSendEmail } from "@/services/audioService";

export default function RecordingStudioPage() {
    const router = useRouter();
    const [storyText, setStoryText] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [audioExt, setAudioExt] = useState(".webm");

    // ── États pour le pipeline ElevenLabs → Firebase Storage → Brevo ──
    const [recipientEmail, setRecipientEmail] = useState("");
    const [recipientName, setRecipientName] = useState("");
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const [aiAudioUrl, setAiAudioUrl] = useState<string | null>(null);
    const [showElevenLabsPanel, setShowElevenLabsPanel] = useState(false);

    // Configuration statique pour le visualiseur audio (évite Math.random au render)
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

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<BlobPart[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Prompteur
    const prompteurRef = useRef<HTMLDivElement>(null);
    const [isAutoScrolling, setIsAutoScrolling] = useState(false);
    const scrollIntervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const savedStory = localStorage.getItem("naaya_studio_story");
        if (savedStory) {
            setTimeout(() => setStoryText(savedStory), 0);
        } else {
            // Pas d'histoire en mémoire, retour au studio précédent
            router.push("/studio");
        }
    }, [router]);

    // Cleanup des timers lors du démontage
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
            if (audioUrl) URL.revokeObjectURL(audioUrl);
        };
    }, [audioUrl]);

    // Formater le temps en MM:SS
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, "0");
        const s = (seconds % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    };

    const handleRecordToggle = async () => {
        if (isRecording) {
            // Arrêter l'enregistrement
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
                mediaRecorderRef.current.stop();
            }
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
            setIsRecording(false);
        } else {
            // Démarrer l'enregistrement
            if (!navigator.mediaDevices) {
                alert("Votre navigateur ne supporte pas l'enregistrement audio ou vous n'êtes pas sur une connexion sécurisée (https).");
                return;
            }

            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const mediaRecorder = new MediaRecorder(stream);
                mediaRecorderRef.current = mediaRecorder;
                chunksRef.current = [];

                mediaRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                        chunksRef.current.push(e.data);
                    }
                };

                mediaRecorder.onstop = () => {
                    const blob = new Blob(chunksRef.current, { type: mediaRecorder.mimeType || "audio/webm" });

                    const ext = mediaRecorder.mimeType.includes("mp4") ? ".mp4" : ".webm";
                    setAudioExt(ext);

                    if (audioUrl) URL.revokeObjectURL(audioUrl);
                    const url = URL.createObjectURL(blob);
                    setAudioUrl(url);

                    // Libérer le micro
                    stream.getTracks().forEach(track => track.stop());
                };

                // Réinitialiser les états
                setAudioUrl(null);
                setRecordingTime(0);

                mediaRecorder.start();
                setIsRecording(true);

                // Démarrer le chronomètre
                timerRef.current = setInterval(() => {
                    setRecordingTime(prev => prev + 1);
                }, 1000);

            } catch (err) {
                console.error("Erreur d'accès au microphone :", err);
                const error = err as Error;
                if (error.name === "NotAllowedError" || error.message?.includes("Permission denied")) {
                    alert("L'accès au microphone a été refusé, veuillez l'autoriser dans les paramètres de votre navigateur.");
                } else if (error.name === "NotFoundError" || error.message?.includes("Requested device not found")) {
                    alert("Aucun microphone n'a été détecté, veuillez en brancher un pour continuer.");
                } else {
                    alert("Impossible d'accéder au microphone, veuillez vérifier les autorisations de votre navigateur.");
                }
            }
        }
    };

    const toggleAutoScroll = () => {
        if (isAutoScrolling) {
            if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
            setIsAutoScrolling(false);
        } else {
            setIsAutoScrolling(true);
            scrollIntervalRef.current = setInterval(() => {
                if (prompteurRef.current) {
                    // Scroll lent pour le prompteur
                    prompteurRef.current.scrollTop += 1;
                }
            }, 50);
        }
    };

    const downloadLabel = `Télécharger (${audioExt})`;

    // ─────────────────────────────────────────────
    // Handler : déclencher ElevenLabs + Firebase Storage + Brevo
    // ─────────────────────────────────────────────
    const handleGenerateWithAI = async () => {
        // Validation : l'email et le prénom sont obligatoires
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
                storyTitle: "Histoire Naaya",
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

    return (
        <div className="flex-grow flex flex-col items-center justify-center relative w-full h-full pb-32 pt-8 px-4 bg-naaya-cream text-slate-900 overflow-hidden font-display">
            {/* Style pour la scrollbar custom du prompteur */}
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

            <div className="w-full max-w-5xl h-[calc(100vh-250px)] flex flex-col p-6 z-10 gap-6">

                {/* En-tête de la zone */}
                <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-stone-200/50 pb-4">
                    <div>
                        <span className="text-naaya-terracotta text-sm font-bold tracking-widest uppercase mb-1 block">Phase 2</span>
                        <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">Le studio d&apos;enregistrement</h1>
                        <p className="text-slate-500 mt-1">Donnez vie à l&apos;histoire lue à haute voix.</p>
                    </div>

                    {/* Options / Bouton de défilement auto */}
                    <div className="flex gap-3 items-center">
                        <button
                            onClick={toggleAutoScroll}
                            className={`px-4 py-2 flex items-center gap-2 rounded-lg border text-sm font-medium transition-all ${isAutoScrolling ? 'border-naaya-terracotta ring-1 ring-naaya-terracotta bg-white text-naaya-terracotta' : 'border-slate-300 bg-white text-slate-700 hover:text-naaya-terracotta/70'}`}
                        >
                            <span className="material-symbols-outlined text-xl">{isAutoScrolling ? 'pause' : 'play_arrow'}</span>
                            Défilement auto
                        </button>
                    </div>
                </div>

                {/* Zone du Prompteur */}
                <div className="flex-1 relative rounded-xl overflow-hidden shadow-2xl ring-1 ring-black/5">
                    <div ref={prompteurRef} className="absolute inset-0 bg-[#1a281f] flex flex-col items-center py-20 px-8 md:px-12 overflow-y-auto custom-scrollbar scroll-smooth">
                        {/* Contenu du Script */}
                        <div className="max-w-3xl text-center space-y-12 animate-fade-in-up">
                            {storyText.split('\n\n').filter(p => p.trim() !== '').map((paragraph, index) => (
                                <p key={index} className="font-quicksand text-3xl md:text-4xl lg:text-[40px] leading-relaxed text-[#fffce8] drop-shadow-sm font-medium">
                                    {paragraph.replace(/\*\*/g, '') /* Supprimer le Markdown ** pour le prompteur */}
                                </p>
                            ))}
                        </div>

                        {/* Indicateur de Scroll */}
                        <div className="mt-20 animate-bounce text-[#fffce8]/30">
                            <span className="material-symbols-outlined !text-3xl">keyboard_arrow_down</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Console d'enregistrement (Fixée en bas) */}
            <footer className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 py-4 px-6 md:px-10 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">

                    {/* Section Chronomètre */}
                    <div className="flex items-center gap-4 min-w-[140px]">
                        <div className="relative size-12 flex items-center justify-center">
                            <svg className="transform -rotate-90 w-full h-full">
                                <circle className="text-slate-100" cx="24" cy="24" fill="transparent" r="20" stroke="currentColor" strokeWidth="3"></circle>
                                {isRecording && (
                                    <circle className="text-naaya-terracotta transition-all duration-1000" cx="24" cy="24" fill="transparent" r="20" stroke="currentColor" strokeDasharray="125.6" strokeDashoffset={125.6 - ((recordingTime % 60) / 60) * 125.6} strokeWidth="3"></circle>
                                )}
                            </svg>
                            {isRecording && <span className="absolute w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs font-medium text-slate-500 tracking-wider">
                                {isRecording ? "Enregistrement" : "Durée"}
                            </span>
                            <span className="text-lg font-bold text-slate-900 font-mono">{formatTime(recordingTime)}</span>
                        </div>
                    </div>

                    {/* Visualiseur d'ondes audio (Simulation CSS) */}
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 w-full">
                        <div className={`flex items-center justify-center gap-[4px] h-12 w-full max-w-md transition-opacity duration-500 ${isRecording ? 'opacity-80' : 'opacity-20'}`}>
                            {VISUALIZER_BARS.map((bar, i) => (
                                <div
                                    key={i}
                                    className={`w-1.5 bg-naaya-terracotta rounded-full ${isRecording ? 'animate-pulse' : ''}`}
                                    style={{
                                        height: isRecording ? `${bar.height}px` : '4px',
                                        animationDelay: `${bar.delay}ms`
                                    }}
                                ></div>
                            ))}
                        </div>
                    </div>

                    {/* Boutons d'Action */}
                    <div className="flex items-center gap-6 min-w-[200px] justify-end">
                        {!audioUrl || isRecording ? (
                            <button
                                onClick={handleRecordToggle}
                                className="flex flex-col items-center justify-center gap-1 group"
                            >
                                <div className={`size-20 md:size-16 rounded-full transition-colors shadow-lg flex items-center justify-center cursor-pointer group-active:scale-95 ${isRecording ? 'bg-red-600 shadow-red-600/25' : 'bg-naaya-terracotta hover:bg-naaya-terracotta/90 shadow-naaya-terracotta/25'}`}>
                                    <span className={`material-symbols-outlined text-white !text-4xl md:!text-3xl ${isRecording ? 'animate-pulse' : ''}`}>
                                        {isRecording ? 'stop' : 'mic'}
                                    </span>
                                </div>
                                <span className={`text-[10px] font-bold tracking-wider mt-1 ${isRecording ? 'text-red-600' : 'text-naaya-terracotta'}`}>
                                    {isRecording ? 'Arrêter' : 'Démarrer le micro'}
                                </span>
                            </button>
                        ) : (
                            <div className="flex flex-col md:flex-row items-center gap-4">
                                <button
                                    onClick={() => {
                                        setAudioUrl(null);
                                        setRecordingTime(0);
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 rounded-full border border-stone-200 hover:bg-stone-50 text-slate-600 text-sm font-medium transition-colors"
                                >
                                    <span className="material-symbols-outlined text-lg">replay</span>
                                    Nouveau
                                </button>
                                <a
                                    href={audioUrl}
                                    download={`naaya_histoire${audioExt}`}
                                    className="flex items-center gap-2 px-5 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-medium shadow-md transition-transform active:scale-95 text-sm"
                                >
                                    <span className="material-symbols-outlined text-lg">download</span>
                                    {downloadLabel}
                                </a>
                            </div>
                        )}
                    </div>

                    {/* ── Panneau ElevenLabs (accordéon) ── */}
                    <div className="w-full mt-4 border-t border-slate-100 pt-4">
                        <button
                            type="button"
                            onClick={() => setShowElevenLabsPanel(!showElevenLabsPanel)}
                            className="flex items-center gap-2 text-sm font-bold text-naaya-terracotta hover:text-naaya-terracotta/80 transition-colors w-full"
                        >
                            <span className="material-symbols-outlined text-lg">voice_selection</span>
                            {showElevenLabsPanel ? "▲" : "▼"}
                            Générer avec ElevenLabs &amp; envoyer par email
                        </button>

                        {showElevenLabsPanel && (
                            <div className="mt-4 p-4 bg-naaya-cream/60 rounded-xl border border-naaya-terracotta/20 flex flex-col md:flex-row gap-4 items-end">
                                {/* Champ Prénom */}
                                <div className="flex flex-col gap-1 flex-1">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                                        Prénom du destinataire
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Ex : Léo"
                                        value={recipientName}
                                        onChange={(e) => setRecipientName(e.target.value)}
                                        disabled={isGeneratingAI}
                                        className="px-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-50"
                                    />
                                </div>

                                {/* Champ Email */}
                                <div className="flex flex-col gap-1 flex-1">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                                        Email destinataire
                                    </label>
                                    <input
                                        type="email"
                                        placeholder="Ex : parent@exemple.com"
                                        value={recipientEmail}
                                        onChange={(e) => setRecipientEmail(e.target.value)}
                                        disabled={isGeneratingAI}
                                        className="px-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-50"
                                    />
                                </div>

                                {/* Bouton Générer */}
                                <button
                                    type="button"
                                    onClick={handleGenerateWithAI}
                                    disabled={isGeneratingAI || !storyText.trim()}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white text-sm font-bold transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                                >
                                    {isGeneratingAI ? (
                                        <>
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Génération...
                                        </>
                                    ) : (
                                        <>
                                            <span className="material-symbols-outlined text-lg">send</span>
                                            Générer &amp; Envoyer
                                        </>
                                    )}
                                </button>

                                {/* Confirmation : lien audio généré */}
                                {aiAudioUrl && (
                                    <a
                                        href={aiAudioUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-medium hover:bg-green-100 transition-colors whitespace-nowrap"
                                    >
                                        <span className="material-symbols-outlined text-lg">check_circle</span>
                                        Écouter l&apos;audio
                                    </a>
                                )}
                            </div>
                        )}
                    </div>

                </div>
            </footer>
        </div>
    );
}
