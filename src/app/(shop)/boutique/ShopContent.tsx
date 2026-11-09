"use client";

// =============================================
// ShopContent — Boutique officielle naaya
// Présentation de la boîte et catalogue des contes audio
// Compatible Firebase Firestore (audios + storyTemplates)
// =============================================

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { 
    Play, 
    Pause, 
    Clock, 
    Baby, 
    ShoppingCart, 
    Check, 
    Sparkles, 
    ShieldCheck, 
    Truck, 
    RotateCcw, 
    Radio, 
    ArrowRight,
    Headphones,
    SlidersHorizontal
} from 'lucide-react';

/** Structure normalisée d'une histoire audio */
export interface AudioStory {
    id: string;
    slug: string;
    title: string;
    description: string;
    price: number;
    cover_image: string;
    duration: string;
    ageRange: string;
    univers: string;
    preview_url?: string;
    author?: string;
}

/** Formater un prix en euros */
function formatPrice(price?: number): string {
    const num = Number(price);
    if (isNaN(num)) return "0,00 €";
    return num.toLocaleString('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 2,
    });
}

/** Normaliser le titre (1ère lettre majuscule) */
function formatTitle(title?: string): string {
    if (!title) return '';
    const clean = title.trim();
    return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export default function ShopContent() {
    const [stories, setStories] = useState<AudioStory[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedAge, setSelectedAge] = useState<string>('all');
    const [addedId, setAddedId] = useState<string | null>(null);
    const [playingStoryId, setPlayingStoryId] = useState<string | null>(null);

    const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
    const { addItem } = useCart();

    // ── Chargement et consolidation des histoires Firestore ──
    useEffect(() => {
        let isMounted = true;

        async function fetchCatalogue() {
            try {
                const resultsMap = new Map<string, AudioStory>();

                // 1. Charger la collection "audios"
                try {
                    const audiosSnap = await getDocs(collection(db, 'audios'));
                    audiosSnap.forEach((docSnap) => {
                        const data = docSnap.data();
                        const id = docSnap.id;
                        const slug = data.slug || id;
                        resultsMap.set(slug, {
                            id,
                            slug,
                            title: data.title || data.titre || "Conte audio naaya",
                            description: data.description || "",
                            price: Number(data.price ?? data.prix ?? 5.90),
                            cover_image: data.cover_image || data.image_url || data.coverImage || "/assets/placeholder.webp",
                            duration: data.duration || data.duree || "15 min",
                            ageRange: data.ageRange || data.age || "3 à 8 ans",
                            univers: data.univers || data.category || "Aventure",
                            preview_url: data.preview_url || data.previewUrl || data.extrait_url || "",
                            author: data.author,
                        });
                    });
                } catch (e) {
                    console.warn("Info: audios collection vide ou non accessible", e);
                }

                // 2. Charger et consolider avec "storyTemplates"
                try {
                    const templatesSnap = await getDocs(collection(db, 'storyTemplates'));
                    templatesSnap.forEach((docSnap) => {
                        const data = docSnap.data();
                        const id = docSnap.id;
                        const slug = data.slug || id;

                        if (!resultsMap.has(slug)) {
                            resultsMap.set(slug, {
                                id,
                                slug,
                                title: data.title || data.titre || "Conte audio naaya",
                                description: data.description || "",
                                price: Number(data.price ?? data.prix ?? 5.90),
                                cover_image: data.coverImage || data.cover_image || data.image_url || "/assets/placeholder.webp",
                                duration: data.duration || data.duree || "20 min",
                                ageRange: data.ageRange || data.age || "5 à 8 ans",
                                univers: data.category || data.univers || "Espace",
                                preview_url: data.previewUrl || data.preview_url || data.extrait_url || "",
                                author: data.author,
                            });
                        }
                    });
                } catch (e) {
                    console.warn("Info: storyTemplates collection non accessible", e);
                }

                if (isMounted) {
                    setStories(Array.from(resultsMap.values()));
                }
            } catch (error) {
                console.error("Erreur chargement catalogue:", error);
                toast.error("Impossible de charger l'ensemble des contes audio.");
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        fetchCatalogue();
        return () => { isMounted = false; };
    }, []);

    // ── Gestion de la lecture audio instantanée ──
    const handleTogglePlay = useCallback((story: AudioStory) => {
        if (!story.preview_url) {
            toast.info("L'extrait audio de cette histoire sera disponible très bientôt !");
            return;
        }

        if (playingStoryId === story.id) {
            if (audioPlayerRef.current) {
                audioPlayerRef.current.pause();
            }
            setPlayingStoryId(null);
        } else {
            if (audioPlayerRef.current) {
                audioPlayerRef.current.pause();
            }
            const player = new Audio(story.preview_url);
            player.onended = () => setPlayingStoryId(null);
            player.onerror = () => {
                setPlayingStoryId(null);
                toast.error("Erreur lors de la lecture de l'extrait.");
            };
            audioPlayerRef.current = player;
            player.play().catch(() => setPlayingStoryId(null));
            setPlayingStoryId(story.id);
        }
    }, [playingStoryId]);

    // Arrêt de l'audio si démontage
    useEffect(() => {
        return () => {
            if (audioPlayerRef.current) {
                audioPlayerRef.current.pause();
            }
        };
    }, []);

    // ── Ajout rapide au panier ──
    const handleAddToCart = useCallback((item: { id: string; name: string; price: number; image: string }) => {
        addItem({
            id: item.id,
            name: formatTitle(item.name),
            price: item.price,
            image: item.image,
            quantity: 1,
        });

        setAddedId(item.id);
        toast.success(`« ${formatTitle(item.name)} » a été ajouté à votre panier !`);
        setTimeout(() => setAddedId(null), 2000);
    }, [addItem]);

    // ── Extraction et normalisation des univers pour les filtres ──
    const rawCategories = Array.from(new Set(stories.map(s => s.univers?.trim()).filter(Boolean)));
    const categories = ['all', ...rawCategories];

    // ── Filtrage combiné (Univers + Âge) ──
    const filteredStories = stories.filter(story => {
        const matchesCategory = selectedCategory === 'all' || 
            story.univers?.toLowerCase() === selectedCategory.toLowerCase();

        let matchesAge = true;
        if (selectedAge !== 'all') {
            const ageStr = (story.ageRange || '').toLowerCase();
            if (selectedAge === '3-5') {
                matchesAge = ageStr.includes('3') || ageStr.includes('4') || ageStr.includes('5');
            } else if (selectedAge === '5-8') {
                matchesAge = ageStr.includes('5') || ageStr.includes('6') || ageStr.includes('7') || ageStr.includes('8');
            } else if (selectedAge === '7-10') {
                matchesAge = ageStr.includes('7') || ageStr.includes('8') || ageStr.includes('9') || ageStr.includes('10');
            }
        }

        return matchesCategory && matchesAge;
    });

    return (
        <div className="bg-naaya-cream text-naaya-dark min-h-screen">
            {/* ═══════════════════════════════════════════════════ */}
            {/* 1. HERO VEDETTE — La Boîte à Histoires naaya       */}
            {/* ═══════════════════════════════════════════════════ */}
            <section className="px-4 lg:px-20 pt-8 md:pt-12 pb-10">
                <div className="max-w-7xl mx-auto rounded-[32px] sm:rounded-[40px] bg-[#f6deae]">
                    <div className="relative overflow-hidden rounded-[32px] sm:rounded-[40px] bg-[#f6deae] min-h-[420px] flex flex-col md:flex-row items-center justify-between p-6 sm:p-10 md:p-14 gap-8 border border-naaya-yellow/40 shadow-sm">
                        
                        {/* Texte & CTA */}
                        <div className="flex-1 space-y-6 z-10 w-full">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-naaya-terracotta text-white text-xs font-bold uppercase tracking-wider shadow-sm">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>L&apos;Incontournable naaya</span>
                            </div>

                            <h1 className="font-quicksand text-[clamp(2rem,5.5vw,3.5rem)] font-bold leading-[1.1] text-naaya-dark">
                                La boîte à histoires <br />
                                <span className="text-naaya-terracotta">qui fait voyager</span>
                            </h1>

                            <p className="font-sans text-base sm:text-lg text-naaya-dark/80 max-w-lg leading-relaxed">
                                Sans écran, sans onde en écoute et éco-conçue. Offrez à vos enfants de 3 à 8 ans l&apos;accès à des milliers d&apos;aventures audio immersives.
                            </p>

                            {/* Badges de réassurance rapide */}
                            <div className="flex flex-wrap gap-2 text-xs font-semibold text-naaya-green">
                                <span className="inline-flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-full border border-naaya-dark/5 shadow-2xs">
                                    <Radio className="w-3.5 h-3.5 text-naaya-terracotta" /> Zéro onde en lecture
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-full border border-naaya-dark/5 shadow-2xs">
                                    <Headphones className="w-3.5 h-3.5 text-naaya-terracotta" /> Audio HD immersif
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-full border border-naaya-dark/5 shadow-2xs">
                                    <ShieldCheck className="w-3.5 h-3.5 text-naaya-terracotta" /> Garantie 2 ans
                                </span>
                            </div>

                            {/* Boutons d'action */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                                <button
                                    onClick={() => handleAddToCart({
                                        id: 'boite-histoire-naaya',
                                        name: 'La Boîte à Histoires naaya',
                                        price: 69.99,
                                        image: 'https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54',
                                    })}
                                    className={`inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-quicksand font-bold text-sm sm:text-base shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer min-h-[52px] whitespace-nowrap ${
                                        addedId === 'boite-histoire-naaya'
                                            ? 'bg-green-600 text-white'
                                            : 'bg-naaya-terracotta text-white hover:bg-naaya-terracotta/90'
                                    }`}
                                >
                                    {addedId === 'boite-histoire-naaya' ? (
                                        <>
                                            <Check className="w-5 h-5 flex-shrink-0" />
                                            <span className="whitespace-nowrap">Ajouté au panier !</span>
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingCart className="w-5 h-5 flex-shrink-0" />
                                            <span className="whitespace-nowrap">Ajouter la boîte (69,99€)</span>
                                        </>
                                    )}
                                </button>

                                <Link 
                                    href="/produits/boite-histoire-naaya" 
                                    className="inline-flex items-center justify-center gap-2 bg-white text-naaya-dark font-quicksand font-bold px-6 sm:px-7 py-3.5 sm:py-4 rounded-full hover:bg-naaya-green hover:text-naaya-cream transition-all border border-naaya-dark/10 shadow-sm min-h-[52px] text-center whitespace-nowrap"
                                >
                                    <span className="whitespace-nowrap">La boîte à histoires en détail</span>
                                    <ArrowRight className="w-4 h-4 flex-shrink-0" />
                                </Link>
                            </div>
                        </div>

                        {/* Visuel Produit Boîte */}
                        <div className="flex-1 relative w-full h-full min-h-[300px] flex justify-center items-center">
                            <div className="absolute inset-0 bg-naaya-terracotta/10 rounded-full blur-3xl animate-pulse" />
                            <div className="relative group">
                                <Image
                                    alt="La boîte à histoires naaya"
                                    className="rounded-[32px] shadow-2xl w-full max-w-sm object-cover aspect-square relative z-10 border-8 border-white transition-transform duration-500 group-hover:scale-105"
                                    src="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54"
                                    width={500}
                                    height={500}
                                    priority
                                />
                                <div className="absolute -bottom-3 -right-3 z-20 bg-naaya-green text-naaya-cream px-4 py-2 rounded-2xl font-quicksand font-bold text-sm shadow-lg border-2 border-white">
                                    Pack Découverte Inclus 🎁
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════ */}
            {/* 2. FILTRES INTERACTIFS (Par Âge & Par Thématique)    */}
            {/* ═══════════════════════════════════════════════════ */}
            <section className="px-4 lg:px-20 py-8">
                <div className="max-w-7xl mx-auto space-y-6 border-b border-naaya-dark/10 pb-8">
                    
                    {/* Filtre Âge */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <Baby className="w-5 h-5 text-naaya-terracotta" />
                            <h2 className="font-quicksand font-bold text-xl text-naaya-dark">Âge de l&apos;enfant :</h2>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {[
                                { label: 'Tous les âges', value: 'all' },
                                { label: '3 - 5 ans', value: '3-5' },
                                { label: '5 - 8 ans', value: '5-8' },
                                { label: '7 - 10 ans', value: '7-10' },
                            ].map(({ label, value }) => (
                                <button
                                    key={value}
                                    onClick={() => setSelectedAge(value)}
                                    className={`px-5 py-2 rounded-full text-sm font-quicksand font-bold transition-all cursor-pointer ${
                                        selectedAge === value
                                            ? 'bg-naaya-dark text-naaya-cream shadow-sm scale-105'
                                            : 'bg-white/80 text-naaya-dark/80 hover:bg-white border border-naaya-dark/10'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Filtre Thématiques / Univers */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                        <div className="flex items-center gap-2">
                            <SlidersHorizontal className="w-5 h-5 text-naaya-terracotta" />
                            <h2 className="font-quicksand font-bold text-xl text-naaya-dark">Univers & Thématiques :</h2>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {categories.map((cat) => {
                                const isAll = cat === 'all';
                                const display = isAll ? 'Toutes les histoires' : formatTitle(cat);
                                const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();

                                return (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`px-5 py-2 rounded-full text-sm font-quicksand font-bold transition-all cursor-pointer ${
                                            isSelected
                                                ? 'bg-naaya-terracotta text-white shadow-sm scale-105'
                                                : 'bg-white/80 text-naaya-dark/80 hover:bg-white border border-naaya-dark/10'
                                        }`}
                                    >
                                        {display}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                </div>
            </section>

            {/* ═══════════════════════════════════════════════════ */}
            {/* 3. GRILLE DES HISTOIRES AUDIO                       */}
            {/* ═══════════════════════════════════════════════════ */}
            <section className="px-4 lg:px-20 py-8 pb-24">
                <div className="max-w-7xl mx-auto">
                    
                    {/* En-tête de résultats */}
                    <div className="flex items-center justify-between mb-8">
                        <p className="text-sm font-medium text-naaya-dark/60">
                            {filteredStories.length} {filteredStories.length > 1 ? 'contes disponibles' : 'conte disponible'}
                        </p>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="animate-pulse space-y-4 bg-white/40 p-4 rounded-[32px]">
                                    <div className="aspect-[4/5] bg-naaya-dark/10 rounded-[28px]" />
                                    <div className="h-5 bg-naaya-dark/10 rounded w-3/4" />
                                    <div className="h-4 bg-naaya-dark/10 rounded w-1/2" />
                                </div>
                            ))}
                        </div>
                    ) : filteredStories.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {filteredStories.map((story) => {
                                const isPlaying = playingStoryId === story.id;
                                const isAdded = addedId === story.id;

                                return (
                                    <div 
                                        key={story.id} 
                                        className="group bg-white rounded-[32px] p-4 border border-naaya-dark/5 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                                    >
                                        <div>
                                            {/* Couverture + Bouton d'aperçu Audio */}
                                            <div className="relative aspect-[4/5] rounded-[24px] overflow-hidden mb-4 bg-naaya-cream/50">
                                                <Image
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    src={story.cover_image}
                                                    alt={story.title}
                                                    fill
                                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                                                />
                                                
                                                {/* Badge Univers */}
                                                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-naaya-terracotta z-10 shadow-xs">
                                                    <span className="font-quicksand font-bold text-[11px] uppercase tracking-wider">
                                                        {story.univers}
                                                    </span>
                                                </div>

                                                {/* Badge Âge */}
                                                <div className="absolute top-3 right-3 bg-naaya-dark/80 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[11px] font-bold z-10">
                                                    {story.ageRange}
                                                </div>

                                                {/* Bouton Play Écoute Directe */}
                                                <button
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        handleTogglePlay(story);
                                                    }}
                                                    aria-label={isPlaying ? "Mettre en pause l'extrait" : "Écouter l'extrait"}
                                                    className={`absolute bottom-3 right-3 w-12 h-12 rounded-full flex items-center justify-center z-20 shadow-lg transition-all transform hover:scale-110 cursor-pointer ${
                                                        isPlaying
                                                            ? 'bg-naaya-terracotta text-white animate-pulse'
                                                            : 'bg-white/95 text-naaya-terracotta hover:bg-naaya-terracotta hover:text-white'
                                                    }`}
                                                >
                                                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                                                </button>
                                            </div>

                                            {/* Infos texte */}
                                            <div className="space-y-2 px-1 mb-4">
                                                <Link href={`/audio/${story.slug}/`} className="block group-hover:text-naaya-terracotta transition-colors">
                                                    <h3 className="font-quicksand font-bold text-lg leading-tight text-naaya-dark line-clamp-1">
                                                        {formatTitle(story.title)}
                                                    </h3>
                                                </Link>

                                                <div className="flex items-center gap-3 text-xs text-naaya-dark/60">
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3.5 h-3.5 text-naaya-terracotta" />
                                                        {story.duration}
                                                    </span>
                                                    <span>•</span>
                                                    <span className="line-clamp-1">{story.ageRange}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Prix & Bouton Ajout Panier */}
                                        <div className="pt-3 border-t border-naaya-dark/5 flex items-center justify-between gap-2 px-1">
                                            <span className="font-quicksand font-bold text-xl text-naaya-green">
                                                {formatPrice(story.price)}
                                            </span>

                                            <button
                                                onClick={() => handleAddToCart({
                                                    id: story.id || story.slug,
                                                    name: story.title,
                                                    price: story.price,
                                                    image: story.cover_image,
                                                })}
                                                aria-label={`Ajouter ${story.title} au panier`}
                                                className={`px-4 py-2.5 rounded-full text-xs font-quicksand font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                                                    isAdded
                                                        ? 'bg-green-600 text-white'
                                                        : 'bg-naaya-green text-naaya-cream hover:bg-naaya-terracotta hover:text-white active:scale-95'
                                                }`}
                                            >
                                                {isAdded ? (
                                                    <>
                                                        <Check className="w-4 h-4" />
                                                        <span>Ajouté !</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShoppingCart className="w-4 h-4" />
                                                        <span>Ajouter</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="py-16 px-6 max-w-xl mx-auto text-center bg-white/80 rounded-[32px] border border-naaya-dark/5 shadow-sm space-y-4 my-8">
                            <Headphones className="w-12 h-12 text-naaya-terracotta mx-auto" />
                            <h3 className="text-xl font-quicksand font-bold text-naaya-dark">
                                Aucun conte ne correspond à ces critères
                            </h3>
                            <p className="text-sm text-naaya-dark/70">
                                Essayez de modifier vos filtres d&apos;âge ou de thématique pour découvrir d&apos;autres aventures.
                            </p>
                            <button
                                onClick={() => {
                                    setSelectedCategory('all');
                                    setSelectedAge('all');
                                }}
                                className="px-6 py-2.5 rounded-full bg-naaya-dark text-naaya-cream text-xs font-bold font-quicksand cursor-pointer"
                            >
                                Réinitialiser les filtres
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════ */}
            {/* 4. BANDEAU DE RÉASSURANCE CLIENT                    */}
            {/* ═══════════════════════════════════════════════════ */}
            <section className="bg-white/70 border-t border-b border-naaya-dark/5 py-12 px-4 lg:px-20">
                <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center sm:text-left">
                    <div className="flex items-center sm:items-start gap-4 flex-col sm:flex-row">
                        <div className="w-12 h-12 rounded-2xl bg-naaya-terracotta/10 text-naaya-terracotta flex items-center justify-center shrink-0">
                            <Truck className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-quicksand font-bold text-base text-naaya-dark">Livraison Offerte</h4>
                            <p className="text-xs text-naaya-dark/70 mt-1">Dès 80 € d&apos;achat en France métropolitaine.</p>
                        </div>
                    </div>

                    <div className="flex items-center sm:items-start gap-4 flex-col sm:flex-row">
                        <div className="w-12 h-12 rounded-2xl bg-naaya-green/10 text-naaya-green flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-quicksand font-bold text-base text-naaya-dark">Garantie 2 ans</h4>
                            <p className="text-xs text-naaya-dark/70 mt-1">Conçue pour durer et réparable en atelier.</p>
                        </div>
                    </div>

                    <div className="flex items-center sm:items-start gap-4 flex-col sm:flex-row">
                        <div className="w-12 h-12 rounded-2xl bg-naaya-yellow/40 text-naaya-dark flex items-center justify-center shrink-0">
                            <RotateCcw className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-quicksand font-bold text-base text-naaya-dark">Satisfait ou Remboursé</h4>
                            <p className="text-xs text-naaya-dark/70 mt-1">30 jours pour tester et faire voyager vos enfants.</p>
                        </div>
                    </div>

                    <div className="flex items-center sm:items-start gap-4 flex-col sm:flex-row">
                        <div className="w-12 h-12 rounded-2xl bg-naaya-terracotta/10 text-naaya-terracotta flex items-center justify-center shrink-0">
                            <Radio className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-quicksand font-bold text-base text-naaya-dark">100% Zéro Onde</h4>
                            <p className="text-xs text-naaya-dark/70 mt-1">Aucune émission lors de l&apos;écoute des histoires.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
