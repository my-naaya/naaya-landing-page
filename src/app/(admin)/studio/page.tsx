"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, UIMessage } from 'ai';
import { useEffect, useRef, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import {
    Sparkles,
    Copy,
    Pencil,
    Eye,
    ArrowRight,
    Lock,
    CheckCircle2,
    Globe,
    BookOpen,
    Smile,
    LogIn,
    ShoppingBag,
    HelpCircle,
    Mic,
    Play,
    Square,
    Mail,
    X,
    Send,
    Crown,
    Loader2,
} from 'lucide-react';
import { usePremiumStatus } from "@/hooks/usePremiumStatus";
import {
    trackStudioOpened,
    trackStoryGenerationStarted,
    trackStoryGenerated,
    trackStoryAudioPreview,
    trackStoryDraftSaved,
    trackStoryBoxAddedToCart,
} from '@/lib/analytics';
import { saveStudioStoryContext } from "@/lib/studioStorage";

// ── Données des sélecteurs guidés du Studio ──
const CULTURES = [
    { id: "Afrique", label: "Afrique", emoji: "🌍", desc: "Contes de la savane et des baobabs" },
    { id: "Asie", label: "Asie", emoji: "🏮", desc: "Légendes poétiques et cerisiers" },
    { id: "Caraïbes", label: "Caraïbes", emoji: "🌺", desc: "Rythmes insulaires et récits marins" },
    { id: "Europe", label: "Europe", emoji: "🏰", desc: "Forêts enchantées et châteaux" },
    { id: "Maghreb", label: "Maghreb", emoji: "🏜️", desc: "Voyages dans les oasis et dunes dorées" },
    { id: "Amériques", label: "Amériques", emoji: "🌴", desc: "Grandes forêts et cités anciennes" },
    { id: "Océanie", label: "Océanie", emoji: "🌊", desc: "Mystères des lagons et des récifs" },
];

const THEMES = [
    { id: "Amitié & partage", label: "Amitié & partage", emoji: "🤝" },
    { id: "Nature & animaux", label: "Nature & animaux", emoji: "🦁" },
    { id: "Courage & confiance", label: "Courage & confiance", emoji: "⭐" },
    { id: "Douce nuit & étoiles", label: "Douce nuit & étoiles", emoji: "🌙" },
    { id: "Magie & découverte", label: "Magie & découverte", emoji: "✨" },
];

const AGES = [
    { id: "3-5 ans", label: "3 - 5 ans", desc: "Douceur, éveil et émerveillement" },
    { id: "6-8 ans", label: "6 - 8 ans", desc: "Aventure, dialogue et autonomie" },
];

export default function StudioPage() {
    const router = useRouter();
    const { addItem } = useCart();

    // ── Statut d'abonnement utilisateur (Premium) ──
    const { isPremium, isLoading: isPremiumLoading } = usePremiumStatus();

    // ── État d'authentification utilisateur ──
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    const [authToken, setAuthToken] = useState<string | null>(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user && !user.isAnonymous) {
                setCurrentUser(user);
                try {
                    const token = await user.getIdToken();
                    setAuthToken(token);
                } catch {
                    setAuthToken(null);
                }
            } else {
                setCurrentUser(null);
                setAuthToken(null);
            }
            setIsAuthLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // ── Champs du formulaire guidé ──
    const [childName, setChildName] = useState("");
    const [selectedAge, setSelectedAge] = useState(AGES[0].id);
    const [selectedCulture, setSelectedCulture] = useState(CULTURES[0].id);
    const [selectedTheme, setSelectedTheme] = useState(THEMES[0].id);
    const [customDetail, setCustomDetail] = useState("");

    // ── Transport AI SDK avec passage dynamique du token Firebase Auth ──
    const transport = useMemo(() => new DefaultChatTransport({
        api: "/api/generate-story/",
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    }), [authToken]);

    const { messages, status, sendMessage } = useChat({
        transport,
        onError: (err) => {
            console.error("[Studio] Erreur lors de la génération :", err);
            toast.error(err.message || "Erreur lors de la génération de l'histoire.");
        },
        messages: [
            {
                id: "welcome-msg",
                role: "assistant",
                parts: [{ type: 'text', text: "Bonjour ! Je suis La Plume Magique. Choisissez le prénom de votre enfant, son âge et son univers pour commencer l'aventure !" }]
            } as UIMessage
        ]
    });

    const isLoading = status === "streaming" || status === "submitted";

    // ── Gestion de l'édition du texte généré ──
    const [editedStory, setEditedStory] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Extraction du dernier message généré
    const lastAssistantMessage = (messages.filter(m => m.role === "assistant").pop()?.parts?.find(p => p.type === 'text') as { type: 'text', text: string } | undefined)?.text || "";
    const welcomeText = (messages[0]?.parts?.find(p => p.type === 'text') as { type: 'text', text: string } | undefined)?.text || "";
    const hasStory = !!lastAssistantMessage && lastAssistantMessage !== welcomeText;
    const currentStory = isEditing || editedStory ? editedStory : (hasStory ? lastAssistantMessage : "");

    // ── Analytics : Tracking d'ouverture du Studio ──
    const hasTrackedOpenRef = useRef(false);
    useEffect(() => {
        if (!isAuthLoading && !hasTrackedOpenRef.current) {
            trackStudioOpened({ authenticated: !!currentUser });
            hasTrackedOpenRef.current = true;
        }
    }, [isAuthLoading, currentUser]);

    // ── Analytics : Tracking de fin de génération de l'histoire ──
    const prevStatusRef = useRef(status);
    useEffect(() => {
        if (prevStatusRef.current === "streaming" && status === "ready" && hasStory) {
            trackStoryGenerated({
                ageGroup: selectedAge,
                culture: selectedCulture,
                theme: selectedTheme,
                length: currentStory.length,
                authenticated: !!currentUser,
            });
        }
        prevStatusRef.current = status;
    }, [status, hasStory, selectedAge, selectedCulture, selectedTheme, currentStory, currentUser]);

    // ── Restauration automatique d'un brouillon sauvegardé via ?draftId= ──
    useEffect(() => {
        if (typeof window === "undefined") return;
        const params = new URLSearchParams(window.location.search);
        const draftId = params.get("draftId");
        if (!draftId) return;

        fetch(`/api/get-draft?draftId=${encodeURIComponent(draftId)}`)
            .then((res) => res.json())
            .then((data) => {
                if (data.success && data.draft) {
                    const { childName: dName, ageGroup, culture, theme, storyText } = data.draft;
                    if (dName) setChildName(dName);
                    if (ageGroup) setSelectedAge(ageGroup);
                    if (culture) setSelectedCulture(culture);
                    if (theme) setSelectedTheme(theme);
                    if (storyText) setEditedStory(storyText);
                    toast.success(`✨ Le brouillon de ${dName || "votre enfant"} a été restauré avec succès !`);
                }
            })
            .catch((err) => console.error("[Studio] Erreur récupération brouillon :", err));
    }, []);

    // ── État et fonction de sauvegarde de brouillon par e-mail (Priorité 5) ──
    const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);
    const [draftEmail, setDraftEmail] = useState("");
    const [isSavingDraft, setIsSavingDraft] = useState(false);

    const handleSaveDraft = async (e: React.FormEvent) => {
        e.preventDefault();
        const targetStory = currentStory.trim();
        if (!draftEmail.trim() || !targetStory) {
            toast.error("Veuillez renseigner une adresse email et générer une histoire.");
            return;
        }

        setIsSavingDraft(true);
        try {
            const res = await fetch("/api/save-draft", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: draftEmail.trim(),
                    childName: childName.trim() || "Mon enfant",
                    culture: selectedCulture,
                    theme: selectedTheme,
                    ageGroup: selectedAge,
                    storyText: targetStory,
                }),
            });

            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Erreur lors de la sauvegarde.");
            }

            // Analytics : Brouillon sauvegardé par email
            trackStoryDraftSaved({
                culture: selectedCulture,
                theme: selectedTheme,
            });

            toast.success(`✨ Brouillon sauvegardé ! Un lien magique a été envoyé à ${draftEmail.trim()}.`);
            setIsDraftModalOpen(false);
        } catch (err: any) {
            toast.error(err.message || "Erreur lors de l'enregistrement du brouillon.");
        } finally {
            setIsSavingDraft(false);
        }
    };

    // ── Lecteur Audio "Coup de cœur" via ElevenLabs (Voix officielle Lily) ──
    const [isPlayingAudio, setIsPlayingAudio] = useState(false);
    const [isLoadingAudio, setIsLoadingAudio] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const cachedAudioUrlRef = useRef<string | null>(null);
    const cachedStoryRef = useRef<string | null>(null);

    const handleToggleAudioPreview = async () => {
        const targetStory = currentStory.trim();
        if (!targetStory) {
            toast.error("Veuillez d'abord générer une histoire.");
            return;
        }

        // Si l'audio est déjà en cours de lecture, on met en pause
        if (isPlayingAudio && audioRef.current) {
            audioRef.current.pause();
            setIsPlayingAudio(false);
            return;
        }

        // Si un extrait est déjà chargé pour cette histoire exacte, on le rejoue directement
        if (audioRef.current && cachedStoryRef.current === targetStory && cachedAudioUrlRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().then(() => {
                setIsPlayingAudio(true);
            }).catch(() => {
                setIsPlayingAudio(false);
            });
            return;
        }

        // Sinon, génération de l'extrait audio via ElevenLabs
        setIsLoadingAudio(true);
        try {
            trackStoryAudioPreview();

            const res = await fetch("/api/preview-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: targetStory }),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || "Impossible de générer l'extrait audio.");
            }

            const blob = await res.blob();
            const audioUrl = URL.createObjectURL(blob);

            // Nettoyage de l'ancien URL révoqué
            if (cachedAudioUrlRef.current) {
                URL.revokeObjectURL(cachedAudioUrlRef.current);
            }

            cachedAudioUrlRef.current = audioUrl;
            cachedStoryRef.current = targetStory;

            if (!audioRef.current) {
                audioRef.current = new Audio();
            }

            const audio = audioRef.current;
            audio.src = audioUrl;
            audio.onplay = () => setIsPlayingAudio(true);
            audio.onpause = () => setIsPlayingAudio(false);
            audio.onended = () => setIsPlayingAudio(false);
            audio.onerror = () => {
                setIsPlayingAudio(false);
                toast.error("Erreur lors de la lecture de l'extrait audio.");
            };

            await audio.play();
            setIsPlayingAudio(true);
        } catch (err: any) {
            console.error("[Studio] Erreur aperçu audio :", err);
            toast.error(err.message || "Erreur lors de la génération de l'extrait audio.");
        } finally {
            setIsLoadingAudio(false);
        }
    };

    useEffect(() => {
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
            }
            if (cachedAudioUrlRef.current) {
                URL.revokeObjectURL(cachedAudioUrlRef.current);
            }
        };
    }, []);

    // ── Déclenchement de la génération guidée ──
    const handleGenerate = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = childName.trim();
        if (!trimmedName) {
            toast.error("Veuillez entrer le prénom de votre enfant.");
            return;
        }

        if (isLoading) return;

        setEditedStory("");
        setIsEditing(false);

        // Analytics : Démarrage de la génération d'histoire
        trackStoryGenerationStarted({
            ageGroup: selectedAge,
            culture: selectedCulture,
            theme: selectedTheme,
        });

        // Construction du prompt structuré transmis à l'IA
        const prompt = `Écris une histoire pour mon enfant ${trimmedName}, âgé(e) de ${selectedAge}. Univers culturel : ${selectedCulture}. Thème central : ${selectedTheme}.${customDetail.trim() ? ` Détail magique à inclure : ${customDetail.trim()}.` : ""}`;
        
        sendMessage({ text: prompt });
    };

    // ── Sauvegarde et navigation vers le studio d'enregistrement (Réservé abonnés) ──
    const handleSaveAndContinue = () => {
        const finalStory = currentStory.trim();
        if (!finalStory) return;

        if (!currentUser) {
            toast.error("Veuillez vous connecter pour enregistrer et télécharger votre histoire.");
            router.push("/connexion?redirect=/studio");
            return;
        }

        if (!isPremium) {
            toast.error("L'enregistrement de voix et le téléchargement audio sont réservés aux membres abonnés.");
            router.push("/abonnement/");
            return;
        }

        saveStudioStoryContext({
            storyText: finalStory,
            childName: childName.trim() || "Mon enfant",
            selectedCulture,
            selectedTheme,
        });
        router.push("/studio/enregistrement");
    };

    // ── Ajout au panier : Boîte naaya avec histoire personnalisée intégrée (69,99€) ──
    const handleOrderBoxWithStory = () => {
        const cleanedName = childName.trim() || "Mon enfant";
        const finalStory = currentStory.trim();
        if (!finalStory) {
            toast.error("Veuillez d'abord générer une histoire pour la boîte !");
            return;
        }

        // Analytics : Boîte personnalisée ajoutée au panier
        trackStoryBoxAddedToCart({
            childName: cleanedName,
            culture: selectedCulture,
            theme: selectedTheme,
            price: 69.99,
        });

        // Création d'une ligne d'article dédiée avec personnalisation
        addItem({
            id: `boite-naaya-${Date.now()}`,
            name: `La boîte à histoires naaya (Personnalisée pour ${cleanedName})`,
            price: 69.99,
            quantity: 1,
            image: 'https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54',
            customization: {
                childName: cleanedName,
                storyTitle: `L'histoire de ${cleanedName}`,
                storyText: finalStory,
                culture: selectedCulture,
                theme: selectedTheme,
                ageGroup: selectedAge,
            }
        });

        toast.success(`✨ La boîte naaya personnalisée pour ${cleanedName} a été ajoutée à votre panier !`);
        router.push("/panier");
    };

    const handleToggleEdit = () => {
        if (isEditing) {
            setIsEditing(false);
        } else {
            if (!editedStory) setEditedStory(currentStory);
            setIsEditing(true);
        }
    };

    const handleCopy = () => {
        if (!currentStory) return;
        const textToCopy = isPremium
            ? currentStory
            : `${currentStory}\n\n(Extrait de conte naaya — Découvrez la suite sur https://my-naaya.com)`;
        navigator.clipboard.writeText(textToCopy);
        toast.success("Texte copié dans le presse-papier !");
    };

    return (
        <div className="flex-grow flex flex-col justify-start items-center pt-8 md:pt-10 pb-12 px-4 md:px-8 bg-naaya-cream text-naaya-dark font-sans">
            
            {/* ── En-tête du Studio ── */}
            <header className="w-full max-w-[1240px] mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/70 backdrop-blur-md p-6 rounded-3xl border border-stone-200/60 shadow-sm">
                <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-naaya-terracotta/10 border border-naaya-terracotta/20 text-naaya-terracotta text-xs font-bold uppercase tracking-wider mb-2">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>L&apos;atelier des histoires</span>
                    </div>
                    <h1 className="font-quicksand font-bold text-2xl md:text-3xl text-naaya-dark tracking-tight">
                        Le Studio <span className="text-naaya-terracotta">naaya</span>
                    </h1>
                    <p className="text-sm text-stone-600 mt-1 max-w-xl">
                        Créez un conte magique et bienveillant, inspiré des cultures du monde, spécialement conçu pour être écouté sans écran.
                    </p>
                </div>

                {/* État de connexion et statut d'abonnement dans l'en-tête */}
                <div className="flex items-center gap-3">
                    {!isAuthLoading && !isPremiumLoading && (
                        currentUser ? (
                            isPremium ? (
                                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-full text-emerald-800 text-xs font-semibold">
                                    <Crown className="w-4 h-4 text-emerald-600" />
                                    <span>Membre abonné : {currentUser.displayName || currentUser.email?.split('@')[0]}</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2.5">
                                    <span className="hidden sm:inline text-xs text-stone-500 font-medium">
                                        Compte gratuit
                                    </span>
                                    <Link
                                        href="/abonnement/"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white rounded-full text-xs font-bold transition-all shadow-xs active:scale-95"
                                    >
                                        <Sparkles className="w-3.5 h-3.5" />
                                        <span>Passer à l&apos;abonnement</span>
                                    </Link>
                                </div>
                            )
                        ) : (
                            <Link
                                href="/connexion?redirect=/studio"
                                className="inline-flex items-center gap-2 px-4 py-2.5 bg-naaya-green hover:bg-naaya-dark text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95"
                            >
                                <LogIn className="w-4 h-4" />
                                <span>Se connecter</span>
                            </Link>
                        )
                    )}
                </div>
            </header>

            {/* ── Corps Principal (Grille 2 Colonnes) ── */}
            <main className="w-full max-w-[1240px] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                {/* ══ Colonne Gauche : Formulaire Guidé de Personnalisation (5 colonnes / 42%) ══ */}
                <section aria-label="Configuration du conte" className="lg:col-span-5 flex flex-col gap-4">
                    <div className="bg-white rounded-3xl p-6 md:p-8 border border-stone-200/80 shadow-md">
                        
                        <div className="flex items-center gap-3 pb-4 border-b border-stone-100 mb-6">
                            <div className="p-2.5 bg-naaya-terracotta/10 rounded-2xl text-naaya-terracotta">
                                <Smile className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="font-quicksand font-bold text-lg text-naaya-dark">1. Personnalisez le héros</h2>
                                <p className="text-xs text-stone-500">Quelques clics suffisent pour éveiller la magie</p>
                            </div>
                        </div>

                        <form onSubmit={handleGenerate} className="space-y-6">
                            
                            {/* 1. Prénom de l'enfant */}
                            <div>
                                <label htmlFor="child-name" className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                                    Prénom de l&apos;enfant <span className="text-naaya-terracotta">*</span>
                                </label>
                                <input
                                    id="child-name"
                                    type="text"
                                    required
                                    value={childName}
                                    onChange={(e) => setChildName(e.target.value)}
                                    placeholder="Ex : Maya, Léo, Amina..."
                                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/40 focus:border-naaya-terracotta transition-all"
                                />
                            </div>

                            {/* 2. Tranche d'âge */}
                            <div>
                                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                                    Tranche d&apos;âge
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    {AGES.map((age) => (
                                        <button
                                            key={age.id}
                                            type="button"
                                            onClick={() => setSelectedAge(age.id)}
                                            className={`p-3 rounded-xl border text-left transition-all ${
                                                selectedAge === age.id
                                                    ? 'border-naaya-terracotta bg-naaya-terracotta/5 ring-1 ring-naaya-terracotta text-naaya-dark font-bold'
                                                    : 'border-stone-200 hover:border-stone-300 text-stone-600 bg-white'
                                            }`}
                                        >
                                            <div className="text-sm font-semibold">{age.label}</div>
                                            <div className="text-[11px] text-stone-500 mt-0.5 leading-snug">{age.desc}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 3. Culture & Univers du monde */}
                            <div>
                                <label htmlFor="culture-select" className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                                    Univers culturel &amp; voyage
                                </label>
                                <div className="relative">
                                    <select
                                        id="culture-select"
                                        value={selectedCulture}
                                        onChange={(e) => setSelectedCulture(e.target.value)}
                                        className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/40 focus:border-naaya-terracotta transition-all pr-10 cursor-pointer"
                                    >
                                        {CULTURES.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.emoji} {c.label} — {c.desc}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-stone-400">
                                        <Globe className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>

                            {/* 4. Thème / Valeur */}
                            <div>
                                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                                    Thème du conte
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {THEMES.map((theme) => (
                                        <button
                                            key={theme.id}
                                            type="button"
                                            onClick={() => setSelectedTheme(theme.id)}
                                            className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all ${
                                                selectedTheme === theme.id
                                                    ? 'bg-naaya-terracotta text-white shadow-sm font-bold'
                                                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                                            }`}
                                        >
                                            <span>{theme.emoji}</span>
                                            <span>{theme.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* 5. Détail magique facultatif */}
                            <div>
                                <label htmlFor="custom-detail" className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                                    Détail magique <span className="text-stone-400 font-normal lowercase">(facultatif)</span>
                                </label>
                                <input
                                    id="custom-detail"
                                    type="text"
                                    value={customDetail}
                                    onChange={(e) => setCustomDetail(e.target.value)}
                                    placeholder="Ex : aime son doudou grenouille, adore observer les étoiles..."
                                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 placeholder-stone-400 text-xs focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/40 focus:border-naaya-terracotta transition-all"
                                />
                            </div>

                            {/* Bouton de génération */}
                            <button
                                type="submit"
                                disabled={isLoading || !childName.trim()}
                                className="w-full flex items-center justify-center gap-2 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-quicksand font-bold py-3.5 px-6 rounded-2xl shadow-md transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-orange-200"
                            >
                                <Sparkles className="w-5 h-5 animate-pulse" />
                                <span>{isLoading ? "La plume magique écrit..." : (childName.trim() ? `Générer l'histoire de ${childName.trim()}` : "Générer l'histoire")}</span>
                            </button>

                            {/* Note de réassurance pour les utilisateurs non abonnés */}
                            {!isPremium && (
                                <p className="text-[11px] text-stone-500 text-center leading-relaxed">
                                    💡 <strong>Mode découverte</strong> : Vous générez un aperçu de conte (1 paragraphe). Abonnez-vous pour débloquer l&apos;histoire complète et l&apos;enregistrer !
                                </p>
                            )}
                        </form>
                    </div>
                </section>

                {/* ══ Colonne Droite : Le Récit Généré & Action Suivante (7 colonnes / 58%) ══ */}
                <section aria-label="Récit généré" className="lg:col-span-7 flex flex-col gap-4">
                    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-md overflow-hidden flex flex-col min-h-[580px]">
                        
                        {/* En-tête de l'éditeur */}
                        <div className="px-6 py-4 bg-stone-50/70 border-b border-stone-100 flex justify-between items-center">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 bg-naaya-yellow/30 rounded-xl text-naaya-dark">
                                    <BookOpen className="w-4 h-4 text-naaya-terracotta" />
                                </div>
                                <div>
                                    <h3 className="font-quicksand font-bold text-base text-naaya-dark">
                                        {childName.trim() ? `L'histoire de ${childName.trim()}` : "Le conte naaya"}
                                    </h3>
                                    <span className="text-[11px] text-stone-500 font-medium">
                                        {isPremium ? "✨ Conte intégral (abonné)" : "🔒 Extrait découverte (1 paragraphe)"}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {hasStory && (
                                    <>
                                        {/* Bouton Pré-écoute audio avec voix ElevenLabs (Lily) */}
                                        <button
                                            type="button"
                                            onClick={handleToggleAudioPreview}
                                            disabled={isLoadingAudio}
                                            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                                                isPlayingAudio
                                                    ? 'bg-naaya-terracotta text-white shadow-sm animate-pulse'
                                                    : isLoadingAudio
                                                    ? 'bg-stone-100 text-stone-400 border border-stone-200 cursor-wait'
                                                    : 'bg-white text-stone-700 hover:text-naaya-terracotta border border-stone-200 hover:border-naaya-terracotta/40'
                                            }`}
                                            title="Écouter un extrait lu par la voix de la conteuse naaya"
                                        >
                                            {isLoadingAudio ? (
                                                <>
                                                    <Loader2 className="w-3 h-3 animate-spin text-naaya-terracotta" />
                                                    <span>Génération voix...</span>
                                                </>
                                            ) : isPlayingAudio ? (
                                                <>
                                                    <Square className="w-3 h-3 fill-current" />
                                                    <span>Pause</span>
                                                    <span className="flex items-center gap-0.5 ml-0.5">
                                                        <span className="w-0.5 h-2 bg-white animate-bounce" style={{ animationDelay: '0ms' }} />
                                                        <span className="w-0.5 h-3 bg-white animate-bounce" style={{ animationDelay: '150ms' }} />
                                                        <span className="w-0.5 h-2 bg-white animate-bounce" style={{ animationDelay: '300ms' }} />
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="w-3 h-3 fill-current text-naaya-terracotta" />
                                                    <span>Écouter l&apos;extrait</span>
                                                </>
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleCopy}
                                            className="p-2 hover:bg-stone-200/60 rounded-xl text-stone-500 hover:text-naaya-terracotta transition-colors text-xs font-semibold flex items-center gap-1.5"
                                            title="Copier le texte"
                                        >
                                            <Copy className="w-4 h-4" />
                                            <span className="hidden sm:inline">Copier</span>
                                        </button>

                                        {isPremium && (
                                            <button
                                                type="button"
                                                onClick={handleToggleEdit}
                                                className={`p-2 rounded-xl transition-colors text-xs font-bold flex items-center gap-1.5 ${
                                                    isEditing 
                                                        ? 'bg-naaya-terracotta/10 text-naaya-terracotta' 
                                                        : 'hover:bg-stone-200/60 text-stone-500 hover:text-naaya-terracotta'
                                                }`}
                                                title={isEditing ? "Afficher l'aperçu" : "Modifier le texte"}
                                            >
                                                {isEditing ? <Eye className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                                                <span>{isEditing ? "Aperçu" : "Modifier"}</span>
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Bannière incitative si utilisateur non abonné */}
                        {!isPremium && hasStory && (
                            <div className="bg-amber-50/80 border-b border-amber-200/60 px-6 py-3 flex items-start gap-3 text-amber-900">
                                <Lock className="w-4 h-4 text-naaya-terracotta flex-shrink-0 mt-0.5" />
                                <div className="text-xs leading-relaxed">
                                    <strong className="font-bold">Extrait découverte (1 paragraphe) :</strong> Le conte intégral (3 à 5 chapitres), l&apos;enregistrement micro et le téléchargement audio sont réservés aux abonnés.{' '}
                                    <Link href="/abonnement/" className="underline font-bold text-naaya-terracotta hover:text-naaya-dark">
                                        Rejoindre l&apos;abonnement naaya
                                    </Link>{' '}
                                    pour débloquer tous les contes en illimité !
                                </div>
                            </div>
                        )}

                        {/* Zone de texte du conte */}
                        <div 
                            className="p-8 md:p-10 flex-grow overflow-y-auto bg-white font-quicksand text-lg leading-relaxed text-stone-800"
                            aria-live="polite"
                        >
                            {isEditing ? (
                                <textarea
                                    value={editedStory}
                                    onChange={(e) => setEditedStory(e.target.value)}
                                    className="w-full h-full min-h-[350px] border-none focus:ring-0 resize-none font-quicksand text-lg leading-relaxed text-stone-800 bg-transparent"
                                    placeholder="Apportez vos touches personnelles ici..."
                                />
                            ) : (
                                <article className="prose max-w-none font-quicksand text-lg leading-loose text-stone-800">
                                    {hasStory ? (
                                        <ReactMarkdown
                                            components={{
                                                strong: ({ ...props }) => <span className="bg-naaya-terracotta/10 px-1 rounded text-naaya-terracotta font-bold" {...props} />,
                                                p: ({ ...props }) => <p className="mb-6" {...props} />
                                            }}
                                        >
                                            {currentStory}
                                        </ReactMarkdown>
                                    ) : (
                                        <div className="text-stone-400 italic text-center py-24 flex flex-col items-center gap-3">
                                            <Sparkles className="w-8 h-8 text-stone-300 animate-pulse" />
                                            <p className="max-w-md text-sm">
                                                Remplissez le formulaire à gauche et cliquez sur <strong>&quot;Générer l&apos;histoire&quot;</strong> pour voir la plume magique rédiger le conte sous vos yeux.
                                            </p>
                                        </div>
                                    )}

                                    {/* Curseur animé pendant la génération streaming */}
                                    {isLoading && (
                                        <span className="inline-block w-1 h-6 bg-naaya-terracotta animate-pulse align-middle ml-1"></span>
                                    )}
                                </article>
                            )}
                        </div>

                        {/* ── Pied de page du Récit & Actions de Conversion ── */}
                        <div className="p-4 sm:p-5 bg-stone-50 border-t border-stone-100 flex flex-col gap-3 w-full">
                            
                            {/* Rangée 1 : Les 2 actions secondaires côte à côte */}
                            <div className="flex flex-row items-center gap-3 w-full">
                                {/* 1. Action : Enregistrement de voix (ou invitation abonnement) */}
                                {isPremium ? (
                                    <button
                                        type="button"
                                        onClick={handleSaveAndContinue}
                                        disabled={!hasStory || isLoading}
                                        className="flex-1 inline-flex items-center justify-center gap-2 text-stone-700 hover:text-naaya-dark font-quicksand font-semibold text-xs sm:text-sm px-4 py-3 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer text-center"
                                    >
                                        <Mic className="w-4 h-4 text-naaya-terracotta shrink-0" />
                                        <span>Enregistrer ma voix</span>
                                    </button>
                                ) : (
                                    <Link
                                        href="/abonnement/"
                                        className="flex-1 inline-flex items-center justify-center gap-2 text-stone-600 hover:text-naaya-dark font-quicksand font-semibold text-xs sm:text-sm px-4 py-3 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 transition-all shadow-xs text-center"
                                        title="L'enregistrement audio est réservé aux abonnés"
                                    >
                                        <Lock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                        <span>Enregistrer ma voix (abonnement)</span>
                                    </Link>
                                )}

                                {/* 2. Action : Sauvegarder par email */}
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!hasStory) {
                                            toast.error("Générez d'abord une histoire pour pouvoir la sauvegarder.");
                                            return;
                                        }
                                        setIsDraftModalOpen(true);
                                    }}
                                    disabled={!hasStory || isLoading}
                                    className="flex-1 inline-flex items-center justify-center gap-2 text-stone-700 hover:text-naaya-dark font-quicksand font-semibold text-xs sm:text-sm px-4 py-3 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer text-center"
                                    title="Recevoir un lien magique par email pour reprendre ce conte plus tard"
                                >
                                    <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                                    <span>Sauvegarder par email</span>
                                </button>
                            </div>

                            {/* Rangée 2 : CTA Principal dont la largeur est égale au cumul des 2 boutons du dessus */}
                            <button
                                type="button"
                                onClick={handleOrderBoxWithStory}
                                disabled={!hasStory || isLoading}
                                className="w-full inline-flex items-center justify-center gap-2.5 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-quicksand font-bold text-sm sm:text-base px-6 py-3.5 rounded-2xl shadow-md shadow-naaya-terracotta/20 transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-center"
                            >
                                <ShoppingBag className="w-5 h-5 shrink-0" />
                                <span>Commander la boîte naaya avec cette histoire (69,99€)</span>
                            </button>

                        </div>

                    </div>
                </section>

            </main>

            {/* ── Modal de Sauvegarde de Brouillon par Email (Priorité 5) ── */}
            {isDraftModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl border border-stone-200 relative animate-in fade-in zoom-in-95 duration-200 font-sans">
                        <button
                            type="button"
                            onClick={() => setIsDraftModalOpen(false)}
                            className="absolute top-5 right-5 text-stone-400 hover:text-stone-700 p-1 rounded-full cursor-pointer"
                            aria-label="Fermer la boîte de dialogue"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                            <Mail className="w-6 h-6" />
                        </div>

                        <h3 className="font-quicksand font-bold text-xl text-naaya-dark mb-2">
                            Sauvegarder mon histoire
                        </h3>
                        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-6">
                            Recevez un lien magique sécurisé par email pour retrouver le conte de <strong>{childName.trim() || "votre enfant"}</strong> à tout moment et le commander plus tard au calme.
                        </p>

                        <form onSubmit={handleSaveDraft} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5 font-quicksand">
                                    Votre adresse e-mail
                                </label>
                                <input
                                    type="email"
                                    required
                                    placeholder="exemple@email.com"
                                    value={draftEmail}
                                    onChange={(e) => setDraftEmail(e.target.value)}
                                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-naaya-terracotta/30 focus:border-naaya-terracotta transition-all"
                                />
                            </div>

                            <div className="flex gap-3 justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsDraftModalOpen(false)}
                                    className="px-5 py-2.5 rounded-xl border border-stone-200 text-stone-600 font-quicksand font-semibold text-sm hover:bg-stone-50 transition-colors cursor-pointer"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSavingDraft}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-naaya-terracotta hover:bg-naaya-terracotta/90 text-white font-quicksand font-bold text-sm rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                                >
                                    {isSavingDraft ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            <span>Envoi...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>M&apos;envoyer le lien</span>
                                            <Send className="w-3.5 h-3.5" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
