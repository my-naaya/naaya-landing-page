'use client';

// =============================================
// AudioContent — Page publique de détail d'un audio
// Client Component : fetche Firestore au runtime (navigateur)
// Reçoit "slug" en prop depuis le Server Component page.tsx
// =============================================

import { useEffect, useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';
import { useCart } from '@/contexts/CartContext';
import Link from 'next/link';
import { 
    Clock, Baby, Mic, BookOpen, SlidersHorizontal, Users, 
    Pencil, Check, ShoppingCart, Play, Pause, ArrowLeft, SearchX 
} from 'lucide-react';

// ── Type des données Firestore pour un audio ──
export interface AudioData {
    id?: string;
    slug: string;
    title: string;
    titre?: string; // Support alias
    price: number;
    prix?: number; // Support alias
    description: string;
    duration: string;
    duree?: string; // Support alias
    age: string;
    cover_image: string;
    image_url?: string; // Support alias
    preview_url: string;
    extrait_url?: string; // Support alias
    author?: string;
    narrator?: string;
    tags?: string[];
    univers?: string;
}

// ── Formater le prix en euros ──
function formatPrice(price?: number): string {
    const numPrice = Number(price);
    if (isNaN(numPrice)) return "0,00 €";
    return numPrice.toLocaleString('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }) + ' €';
}

// ── Formater le temps audio (42 → "0:42") ──
function formatTime(seconds?: number): string {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// ── Formater avec une seule majuscule au début ──
function formatSentenceCase(text?: string): string {
    if (!text || typeof text !== 'string') return '';
    const lower = text.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
}

interface AudioContentProps {
    slug: string;
    initialAudio?: AudioData | null;
}

export default function AudioContent({ slug, initialAudio = null }: AudioContentProps) {
    const [audio, setAudio] = useState<AudioData | null>(initialAudio);
    const [loading, setLoading] = useState(!initialAudio);
    const [addedToCart, setAddedToCart] = useState(false);
    
    // États du lecteur
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const { addItem } = useCart();

    useEffect(() => {
        // Si les données sont déjà initialisées et correspondent au slug/id, aucun fetch nécessaire
        if (audio && (audio.slug === slug || audio.id === slug)) {
            return;
        }

        let isMounted = true;

        async function fetchAudio() {
            try {
                // 1. Chercher par champ "slug" dans "audios"
                const q = query(collection(db, 'audios'), where('slug', '==', slug));
                const querySnap = await getDocs(q);

                let data: AudioData | null = null;

                if (!querySnap.empty) {
                    const docSnap = querySnap.docs[0];
                    data = { ...docSnap.data(), id: docSnap.id } as AudioData;
                } else {
                    // 2. Fallback ID dans "audios"
                    const docRef = doc(db, 'audios', slug);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        data = { ...docSnap.data(), id: docSnap.id } as AudioData;
                    }
                }

                // 3. Fallback dans "storyTemplates" si absent de "audios"
                if (!data) {
                    const stQuery = query(collection(db, 'storyTemplates'), where('slug', '==', slug));
                    const stSnap = await getDocs(stQuery);
                    if (!stSnap.empty) {
                        const sData = stSnap.docs[0].data();
                        data = {
                            id: stSnap.docs[0].id,
                            slug: sData.slug || stSnap.docs[0].id,
                            title: sData.title || sData.titre,
                            price: sData.price ?? sData.prix ?? 0,
                            description: sData.description || '',
                            duration: sData.duration || sData.duree || '',
                            age: sData.ageRange || sData.age || '',
                            cover_image: sData.coverImage || sData.cover_image || sData.image_url || '',
                            preview_url: sData.previewUrl || sData.preview_url || '',
                            author: sData.author,
                            narrator: sData.narrator,
                            univers: sData.category || sData.univers,
                        };
                    } else {
                        const stDocRef = doc(db, 'storyTemplates', slug);
                        const stDocSnap = await getDoc(stDocRef);
                        if (stDocSnap.exists()) {
                            const sData = stDocSnap.data();
                            data = {
                                id: stDocSnap.id,
                                slug: sData.slug || stDocSnap.id,
                                title: sData.title || sData.titre,
                                price: sData.price ?? sData.prix ?? 0,
                                description: sData.description || '',
                                duration: sData.duration || sData.duree || '',
                                age: sData.ageRange || sData.age || '',
                                cover_image: sData.coverImage || sData.cover_image || sData.image_url || '',
                                preview_url: sData.previewUrl || sData.preview_url || '',
                                author: sData.author,
                                narrator: sData.narrator,
                                univers: sData.category || sData.univers,
                            };
                        }
                    }
                }

                if (isMounted) {
                    setAudio(data);
                }
            } catch (error) {
                console.error('Erreur Firestore (AudioContent) :', error);
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchAudio();
        return () => { isMounted = false; };
    }, [slug, initialAudio]);

    // Gestion lecteur
    const togglePlay = useCallback(() => {
        const player = audioRef.current;
        if (!player) return;
        if (isPlaying) player.pause();
        else player.play();
        setIsPlaying(!isPlaying);
    }, [isPlaying]);

    const handleTimeUpdate = useCallback(() => {
        if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
    }, []);

    const handleLoadedMetadata = useCallback(() => {
        if (audioRef.current) setDuration(audioRef.current.duration);
    }, []);

    const handleEnded = useCallback(() => {
        setIsPlaying(false);
        setCurrentTime(0);
    }, []);

    const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const player = audioRef.current;
        if (!player || !duration) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;
        player.currentTime = ratio * duration;
    }, [duration]);

    function handleAddToCart() {
        if (!audio) return;
        addItem({
            id: audio.id || audio.slug,
            name: formatSentenceCase(audio.title || audio.titre) || 'Histoire audio',
            price: audio.price ?? audio.prix ?? 0,
            image: audio.cover_image || audio.image_url || '',
            quantity: 1,
        });
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
    }

    if (loading) {
        return (
            <div className="bg-naaya-cream min-h-screen pt-8 md:pt-12">
                <div className="max-w-5xl mx-auto px-4 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
                        <div className="aspect-[2/3] bg-gray-200 rounded-xl" />
                        <div className="space-y-4">
                            <div className="h-10 bg-gray-200 rounded w-full" />
                            <div className="h-6 bg-gray-200 rounded w-3/4" />
                            <div className="h-20 bg-gray-200 rounded w-full" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!audio) {
        return (
            <div className="bg-naaya-cream min-h-[50vh] flex items-center justify-center">
                <div className="text-center space-y-4">
                    <SearchX className="w-16 h-16 text-gray-300 mx-auto" />
                    <p className="text-lg text-gray-500">Histoire audio introuvable</p>
                    <Link href="/boutique" className="inline-flex items-center gap-2 text-primary font-semibold">
                        <ArrowLeft className="w-4 h-4" /> Retour à la boutique
                    </Link>
                </div>
            </div>
        );
    }

    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
    const previewUrl = audio.preview_url || audio.extrait_url;

    return (
        <div className="bg-naaya-cream text-naaya-green pb-20">
            {previewUrl && (
                <audio
                    ref={audioRef}
                    src={previewUrl}
                    preload="metadata"
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={handleEnded}
                />
            )}

            <nav className="max-w-7xl mx-auto px-4 py-6">
                <div className="flex gap-2 text-sm text-text-muted">
                    <Link href="/" className="hover:text-primary transition-colors">Accueil</Link>
                    <span>/</span>
                    <Link href="/boutique" className="hover:text-primary transition-colors">Boutique</Link>
                    <span>/</span>
                    <span className="text-naaya-green font-medium">{formatSentenceCase(audio.title || audio.titre)}</span>
                </div>
            </nav>

            <section className="max-w-7xl mx-auto px-4 py-8 md:py-12">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
                    {/* Image */}
                    <div className="md:col-span-5 flex justify-center">
                        <div className="w-full max-w-[340px] aspect-[2/3] relative rounded-xl shadow-2xl overflow-hidden">
                            <Image
                                src={audio.cover_image || audio.image_url || '/icon.png'}
                                alt={audio.title || audio.titre || "Histoire audio naaya"}
                                fill
                                sizes="(max-width: 768px) 100vw, 340px"
                                priority
                                className="object-cover"
                            />
                        </div>
                    </div>

                    {/* Infos */}
                    <div className="md:col-span-7 space-y-6">
                        <h1 className="text-[clamp(1.85rem,5.5vw,3rem)] font-bold font-heading leading-tight">
                            {formatSentenceCase(audio.title || audio.titre)}
                        </h1>

                        {audio.author && (
                            <p className="text-lg text-text-muted">
                                Une histoire de <span className="text-naaya-green font-semibold">{audio.author}</span>
                            </p>
                        )}

                        <div className="flex flex-wrap gap-3">
                            <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full border border-naaya-green/5 shadow-sm">
                                <Clock className="w-5 h-5 text-primary" />
                                <span className="text-sm font-bold">{audio.duration || audio.duree}</span>
                            </div>
                            <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full border border-naaya-green/5 shadow-sm">
                                <Baby className="w-5 h-5 text-primary" />
                                <span className="text-sm font-bold">{audio.age}</span>
                            </div>
                            {audio.narrator && (
                                <div className="flex items-center gap-2 bg-white/80 px-4 py-2 rounded-full border border-naaya-green/5 shadow-sm">
                                    <Mic className="w-5 h-5 text-primary" />
                                    <span className="text-sm font-bold">{audio.narrator}</span>
                                </div>
                            )}
                        </div>

                        <div className="text-3xl font-bold text-primary">
                            {formatPrice(audio.price ?? audio.prix)}
                        </div>

                        {/* Lecteur Extrait */}
                        {previewUrl && (
                            <div className="bg-white/80 border border-naaya-green/5 rounded-2xl p-5 max-w-md shadow-sm">
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={togglePlay}
                                        className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                                    >
                                        {isPlaying ? <Pause /> : <Play className="ml-1" />}
                                    </button>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold mb-2">Écouter un extrait</p>
                                        <div 
                                            className="h-2 bg-gray-100 rounded-full cursor-pointer overflow-hidden"
                                            onClick={handleProgressClick}
                                        >
                                            <div 
                                                className="h-full bg-primary transition-all duration-200"
                                                style={{ width: `${progressPercent}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs text-text-muted mt-1">
                                            <span>{formatTime(currentTime)}</span>
                                            <span>{formatTime(duration)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <button
                            onClick={handleAddToCart}
                            className={`w-full md:max-w-md py-4 px-8 text-lg font-bold cursor-pointer gap-3 whitespace-nowrap ${HAND_DRAWN_CTA_BASE} ${
                                addedToCart ? 'bg-green-500 text-white' : 'bg-naaya-green text-naaya-cream'
                            }`}
                        >
                            <HandDrawnPillOutline strokeColor={addedToCart ? '#3c3c3b' : '#fffce8'} />
                            <span className="relative z-10 flex items-center justify-center gap-3">
                                {addedToCart ? <Check /> : <ShoppingCart />}
                                {addedToCart ? 'Ajouté au panier !' : 'Acheter cette histoire'}
                            </span>
                        </button>
                    </div>
                </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-6">
                        <h2 className="text-2xl font-bold font-heading flex items-center gap-2">
                            <BookOpen className="text-primary" /> Résumé
                        </h2>
                        <div className="text-lg text-naaya-green/80 leading-relaxed space-y-4">
                            {(audio.description || '').split('\n').map((p, i) => (
                                <p key={i}>{p}</p>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-white/80 p-6 rounded-2xl border border-naaya-green/5 shadow-sm">
                            <h3 className="text-xl font-bold font-heading mb-4 flex items-center gap-2">
                                <SlidersHorizontal className="w-5 h-5 text-primary" /> Caractéristiques
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between py-2 border-b border-dashed border-gray-100">
                                    <span className="text-text-muted">Durée</span>
                                    <span className="font-bold">{audio.duration || audio.duree}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-dashed border-gray-100">
                                    <span className="text-text-muted">Âge</span>
                                    <span className="font-bold">{audio.age}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-dashed border-gray-100">
                                    <span className="text-text-muted">Format</span>
                                    <span className="font-bold">Audio HD</span>
                                </div>
                                <div className="flex justify-between py-2">
                                    <span className="text-text-muted">Langue</span>
                                    <span className="font-bold">Français</span>
                                </div>
                            </div>
                        </div>

                        {(audio.author || audio.narrator) && (
                            <div className="bg-white/80 p-6 rounded-2xl border border-naaya-green/5 shadow-sm">
                                <h3 className="text-xl font-bold font-heading mb-4 flex items-center gap-2">
                                    <Users className="w-5 h-5 text-primary" /> Crédits
                                </h3>
                                <div className="space-y-4">
                                    {audio.author && (
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                                                <Pencil className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-text-muted font-bold uppercase">Auteur</p>
                                                <p className="font-bold">{audio.author}</p>
                                            </div>
                                        </div>
                                    )}
                                    {audio.narrator && (
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                                                <Mic className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-text-muted font-bold uppercase">Narrateur</p>
                                                <p className="font-bold">{audio.narrator}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* ════════════════════════════════════════ */}
            {/* BOUTON STICKY MOBILE — Ajouter au panier */}
            {/* ════════════════════════════════════════ */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-naaya-dark/10 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col">
                        <span className="text-lg font-bold text-naaya-green">
                            {formatPrice(audio.price ?? audio.prix)}
                        </span>
                        <span className="text-xs text-text-muted">Audio numérique HD</span>
                    </div>
                    <button
                        onClick={handleAddToCart}
                        className={`${HAND_DRAWN_CTA_BASE} gap-2 px-6 py-3 min-h-[48px] font-semibold text-sm cursor-pointer ${
                            addedToCart
                                ? 'bg-green-500 text-white'
                                : 'bg-naaya-green text-naaya-cream'
                        }`}
                    >
                        <HandDrawnPillOutline strokeColor={addedToCart ? '#3c3c3b' : '#fffce8'} />
                        <span className="relative z-10 flex items-center gap-2">
                            {addedToCart ? <Check className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
                            <span>{addedToCart ? 'Ajouté !' : 'Ajouter au panier'}</span>
                        </span>
                    </button>
                </div>
            </div>

            {/* Spacer pour le bouton sticky mobile */}
            <div className="md:hidden h-20" />
        </div>
    );
}
