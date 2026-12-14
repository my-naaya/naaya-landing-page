"use client";

// =============================================
// ShopContent - Boutique officielle naaya
// Optimise pour le mot-cle principal : "boîte à histoires"
// Pre-lancement : Conversion = Inscription Liste d'attente
// Design des 5 filtres avec catalogue des contes audio de test
// Typographie stricte (Amatic SC pour les titres, Work Sans pour le corps) :
// - H1 : font-heading font-extrabold
// - Titres (H2, H3) : font-heading font-bold
// - Paragraphes : font-body font-normal
// =============================================

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { 
    Sparkles, 
    Radio, 
    ArrowRight, 
    Headphones, 
    Leaf, 
    Moon, 
    Volume2, 
    BookOpen, 
    Clock, 
    Play, 
    Pause, 
    ShoppingCart, 
    Check, 
    Filter,
    Compass,
    SunMedium
} from 'lucide-react';
import ShopWaitlistSection from '@/components/shop/ShopWaitlistSection';
import ShopFaqSection from '@/components/shop/ShopFaqSection';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { HandDrawnPillOutline, HAND_DRAWN_CTA_BASE } from '@/components/ui/HandDrawnPillOutline';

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

// 4 contes audio de reference naaya
const DEFAULT_STORIES: AudioStory[] = [
    {
        id: 'l-odyssee-des-etoiles',
        slug: 'l-odyssee-des-etoiles',
        title: "L'odyssée des étoiles",
        description: "Un voyage incroyable à travers la galaxie pour trouver une planète mystérieuse.",
        price: 5.90,
        cover_image: "/assets/header-child.webp",
        duration: "22 min",
        ageRange: "5 à 8 ans",
        univers: "Espace",
        preview_url: "/audio/ambiances/europe.m4a",
    },
    {
        id: 'la-maison-aux-100-portes',
        slug: 'la-maison-aux-100-portes',
        title: "La maison aux 100 portes",
        description: "Chaque porte cache un monde différent. Oserez-vous toutes les ouvrir ?",
        price: 6.90,
        cover_image: "/assets/header-child.webp",
        duration: "30 min",
        ageRange: "7 à 10 ans",
        univers: "Mystère",
        preview_url: "/audio/ambiances/asie.m4a",
    },
    {
        id: 'le-secret-du-pharaon',
        slug: 'le-secret-du-pharaon',
        title: "Le secret du pharaon",
        description: "Une enquête palpitante au cœur de l'Égypte antique au milieu des pyramides.",
        price: 4.50,
        cover_image: "/assets/header-child.webp",
        duration: "18 min",
        ageRange: "6 à 9 ans",
        univers: "Histoire",
        preview_url: "/audio/ambiances/afrique.m4a",
    },
    {
        id: 'mystere-foret-enchantee',
        slug: 'mystere-foret-enchantee',
        title: "Le mystère de la forêt enchantée",
        description: "Plongez au cœur d'une aventure inoubliable où magie et nature s'entrelacent.",
        price: 4.90,
        cover_image: "/assets/header-child.webp",
        duration: "15 min",
        ageRange: "3 à 6 ans",
        univers: "Nature",
        preview_url: "/audio/ambiances/maghreb.m4a",
    },
];

function formatPrice(price?: number): string {
    const num = Number(price);
    if (isNaN(num)) return "0,00 €";
    return num.toLocaleString('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 2,
    });
}

function formatTitle(title?: string): string {
    if (!title) return '';
    const clean = title.trim();
    return clean.charAt(0).toUpperCase() + clean.slice(1);
}

interface ShopContentProps {
    h1Title?: string;
    breadcrumbLabel?: string;
}

export default function ShopContent({ 
    h1Title = "La boîte à histoires audio pensée pour l'imaginaire des enfants",
    breadcrumbLabel,
}: ShopContentProps) {
    const [stories, setStories] = useState<AudioStory[]>(DEFAULT_STORIES);
    const [loading, setLoading] = useState(false);
    
    // Etats des 5 filtres
    const [selectedAge, setSelectedAge] = useState<string>('all');
    const [selectedType, setSelectedType] = useState<string>('all');
    const [selectedTheme, setSelectedTheme] = useState<string>('all');
    const [selectedMoment, setSelectedMoment] = useState<string>('all');
    const [selectedDuration, setSelectedDuration] = useState<string>('all');

    const [addedId, setAddedId] = useState<string | null>(null);
    const [playingStoryId, setPlayingStoryId] = useState<string | null>(null);

    const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
    const { addItem } = useCart();

    // Chargement et consolidation avec Firestore si disponible
    useEffect(() => {
        let isMounted = true;

        async function fetchCatalogue() {
            setLoading(true);
            try {
                const resultsMap = new Map<string, AudioStory>();
                DEFAULT_STORIES.forEach(s => resultsMap.set(s.slug, s));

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
                            cover_image: data.cover_image || data.image_url || data.coverImage || "/assets/header-child.webp",
                            duration: data.duration || data.duree || "15 min",
                            ageRange: data.ageRange || data.age || "3 à 8 ans",
                            univers: data.univers || data.category || "Aventure",
                            preview_url: data.preview_url || data.previewUrl || data.extrait_url || "",
                            author: data.author,
                        });
                    });
                } catch (e) {
                    console.warn("Info: chargement Firestore optionnel", e);
                }

                if (isMounted) {
                    setStories(Array.from(resultsMap.values()));
                }
            } catch (err) {
                console.warn("Utilisation du catalogue par défaut", err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        fetchCatalogue();
        return () => { isMounted = false; };
    }, []);

    // Gestion du lecteur audio d'extrait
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
                toast.error("Erreur lors de la lecture de l'extrait audio.");
            };
            audioPlayerRef.current = player;
            player.play().catch(() => setPlayingStoryId(null));
            setPlayingStoryId(story.id);
        }
    }, [playingStoryId]);

    // Arret audio si demontage
    useEffect(() => {
        return () => {
            if (audioPlayerRef.current) {
                audioPlayerRef.current.pause();
            }
        };
    }, []);

    // Ajout au panier
    const handleAddToCart = useCallback((item: { id: string; name: string; price: number; image: string }) => {
        addItem({
            id: item.id,
            name: formatTitle(item.name),
            price: item.price,
            image: item.image,
            quantity: 1,
        });

        setAddedId(item.id);
        toast.success(`« ${formatTitle(item.name)} » a été ajouté à votre sélection.`);
        setTimeout(() => setAddedId(null), 2000);
    }, [addItem]);

    // Filtrage multicritere
    const filteredStories = stories.filter(story => {
        if (selectedType === 'box') {
            return false;
        }

        let matchesAge = true;
        if (selectedAge !== 'all') {
            const ageStr = (story.ageRange || '').toLowerCase();
            if (selectedAge === '3-5') {
                matchesAge = ageStr.includes('3') || ageStr.includes('4') || ageStr.includes('5') || ageStr.includes('6');
            } else if (selectedAge === '5-8') {
                matchesAge = ageStr.includes('5') || ageStr.includes('6') || ageStr.includes('7') || ageStr.includes('8') || ageStr.includes('9');
            } else if (selectedAge === '7-10') {
                matchesAge = ageStr.includes('7') || ageStr.includes('8') || ageStr.includes('9') || ageStr.includes('10');
            }
        }

        let matchesTheme = true;
        if (selectedTheme !== 'all') {
            matchesTheme = story.univers?.toLowerCase() === selectedTheme.toLowerCase();
        }

        let matchesMoment = true;
        if (selectedMoment !== 'all') {
            if (selectedMoment === 'coucher') {
                matchesMoment = story.slug === 'mystere-foret-enchantee' || story.slug === 'le-secret-du-pharaon';
            } else if (selectedMoment === 'journee') {
                matchesMoment = story.slug === 'l-odyssee-des-etoiles' || story.slug === 'la-maison-aux-100-portes';
            } else if (selectedMoment === 'voyage') {
                matchesMoment = true;
            }
        }

        let matchesDuration = true;
        if (selectedDuration !== 'all') {
            const durNum = parseInt(story.duration, 10) || 20;
            if (selectedDuration === 'courte') {
                matchesDuration = durNum <= 15;
            } else if (selectedDuration === 'moyenne') {
                matchesDuration = durNum > 15 && durNum <= 25;
            } else if (selectedDuration === 'longue') {
                matchesDuration = durNum > 25;
            }
        }

        return matchesAge && matchesTheme && matchesMoment && matchesDuration;
    });

    return (
        <main className="bg-naaya-cream text-naaya-dark min-h-screen font-body">
            
            {/* =================================================== */}
            {/* 1. HERO - Introduction & H1 Semantique              */}
            {/* =================================================== */}
            <section 
                aria-labelledby="titre-hero"
                className="px-4 lg:px-20 pt-8 md:pt-12 pb-10"
            >
                {breadcrumbLabel && (
                    <div className="max-w-7xl mx-auto mb-4 px-1">
                        <Breadcrumb
                            items={[
                                { label: 'Accueil', href: '/' },
                                { label: 'Boutique', href: '/boutique/' },
                                { label: breadcrumbLabel },
                            ]}
                        />
                    </div>
                )}
                <div className="max-w-7xl mx-auto rounded-[32px] sm:rounded-[40px] bg-naaya-yellow p-6 sm:p-10 md:p-14 border border-naaya-yellow-400/60 shadow-sm relative overflow-hidden">
                    
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8 z-10 relative">
                        
                        {/* Texte & Actions de conversion (Liste d'attente) */}
                        <div className="flex-1 space-y-6 w-full">
                            
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-naaya-terracotta text-white text-xs font-body font-bold uppercase tracking-wider shadow-sm">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Pré-lancement officiel</span>
                            </div>

                            {/* H1 unique et obligatoire sur la page */}
                            <h1 
                                id="titre-hero"
                                className="font-heading text-[clamp(1.9rem,5vw,3.25rem)] font-extrabold leading-[1.15] text-naaya-dark"
                            >
                                {h1Title}
                            </h1>

                            {/* Texte d'introduction */}
                            <p className="font-body font-normal text-base sm:text-lg text-naaya-dark/85 max-w-xl leading-relaxed">
                                Le soir, la bataille contre les écrans se joue souvent au moment du coucher. <strong className="font-body font-bold text-naaya-dark">naaya</strong> propose une autre issue : une boîte à histoires audio que l&apos;enfant écoute, manipule et fait vivre, sans aucune sollicitation visuelle.
                            </p>

                            {/* Badges de reassurance factuels */}
                            <div className="flex flex-wrap gap-2 text-xs font-body font-medium text-naaya-green">
                                <span className="inline-flex items-center gap-1.5 bg-white/90 px-3.5 py-1.5 rounded-full border border-naaya-dark/5 shadow-2xs">
                                    <Radio className="w-3.5 h-3.5 text-naaya-terracotta" /> Sans onde en écoute
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white/90 px-3.5 py-1.5 rounded-full border border-naaya-dark/5 shadow-2xs">
                                    <Volume2 className="w-3.5 h-3.5 text-naaya-terracotta" /> Audio immersif
                                </span>
                                <span className="inline-flex items-center gap-1.5 bg-white/90 px-3.5 py-1.5 rounded-full border border-naaya-dark/5 shadow-2xs">
                                    <Leaf className="w-3.5 h-3.5 text-naaya-green" /> Matériaux biosourcés (sans bois)
                                </span>
                            </div>

                            {/* CTA Pre-lancement - Les 2 boutons sur une seule et meme ligne */}
                            <div className="flex flex-row items-center gap-2.5 sm:gap-4 pt-2 flex-nowrap">
                                <a
                                    href="#liste-attente"
                                    className={`${HAND_DRAWN_CTA_BASE} inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 md:px-7 py-3 sm:py-3.5 font-body font-bold text-xs sm:text-sm md:text-base shadow-lg bg-naaya-terracotta text-white hover:bg-naaya-terracotta/90 min-h-[46px] sm:min-h-[50px] whitespace-nowrap shrink-0`}
                                >
                                    <HandDrawnPillOutline />
                                    <span className="relative z-10">Rejoindre la liste d&apos;attente</span>
                                    <ArrowRight className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                                </a>

                                <Link 
                                    href="/produits/boite-histoire-naaya/" 
                                    className={`${HAND_DRAWN_CTA_BASE} inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-white text-naaya-dark font-body font-bold px-3.5 sm:px-5 md:px-6 py-3 sm:py-3.5 hover:bg-naaya-green hover:text-naaya-cream shadow-sm min-h-[46px] sm:min-h-[50px] text-center whitespace-nowrap text-xs sm:text-sm md:text-base shrink-0`}
                                >
                                    <HandDrawnPillOutline />
                                    <span className="relative z-10">Découvrir la conteuse naaya</span>
                                    <ArrowRight className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                                </Link>
                            </div>

                        </div>

                        {/* Visuel principal avec dimensions WebP */}
                        <div className="flex-1 relative w-full flex justify-center items-center">
                            <div className="relative group">
                                <Image
                                    alt="Boîte à histoires audio naaya sans écran pour enfant de 3 à 8 ans"
                                    className="rounded-[32px] shadow-2xl w-full max-w-sm sm:max-w-md object-cover aspect-square relative z-10 border-8 border-white transition-transform duration-500 group-hover:scale-102"
                                    src="https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54"
                                    width={480}
                                    height={480}
                                    priority
                                />
                                <div className="absolute -bottom-3 -right-3 z-20 bg-naaya-green text-naaya-cream px-4 py-2 rounded-2xl font-body font-bold text-xs sm:text-sm shadow-lg border-2 border-white">
                                    Conteuse audio sans écran
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* =================================================== */}
            {/* 2. SECTION FILTRES : 5 Facettes d'aide au choix     */}
            {/* =================================================== */}
            <section 
                aria-labelledby="titre-filtres"
                className="px-4 lg:px-20 py-8"
            >
                <div className="max-w-7xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-naaya-dark/10 shadow-xs space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-naaya-terracotta/10 text-naaya-terracotta flex items-center justify-center shrink-0">
                            <Filter className="w-4 h-4" />
                        </div>
                        <div>
                            <h2 
                                id="titre-filtres" 
                                className="font-heading text-lg sm:text-xl font-bold text-naaya-dark"
                            >
                                Trouver l&apos;histoire ou l&apos;écoute idéale pour votre enfant
                            </h2>
                            <p className="font-body font-normal text-xs sm:text-sm text-naaya-dark/70">
                                Explorez nos critères pour adapter chaque moment d&apos;écoute selon les besoins de votre famille.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-2">
                        {/* 1. Filtre Âge */}
                        <div className="space-y-1.5">
                            <label htmlFor="filter-age" className="text-xs font-body font-bold text-naaya-dark/80 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-naaya-terracotta" /> Âge
                            </label>
                            <select 
                                id="filter-age"
                                value={selectedAge} 
                                onChange={(e) => setSelectedAge(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-naaya-dark/15 text-xs sm:text-sm font-body font-normal text-naaya-dark bg-white focus:outline-none focus:border-naaya-terracotta cursor-pointer"
                            >
                                <option value="all">Tous les âges (3-10 ans)</option>
                                <option value="3-5">Tout-petits (3 à 5 ans)</option>
                                <option value="5-8">Enfants (5 à 8 ans)</option>
                                <option value="7-10">Grands (7 à 10 ans)</option>
                            </select>
                        </div>

                        {/* 2. Filtre Type de produit */}
                        <div className="space-y-1.5">
                            <label htmlFor="filter-type" className="text-xs font-body font-bold text-naaya-dark/80 flex items-center gap-1.5">
                                <Headphones className="w-3.5 h-3.5 text-naaya-terracotta" /> Type de produit
                            </label>
                            <select 
                                id="filter-type"
                                value={selectedType} 
                                onChange={(e) => setSelectedType(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-naaya-dark/15 text-xs sm:text-sm font-body font-normal text-naaya-dark bg-white focus:outline-none focus:border-naaya-terracotta cursor-pointer"
                            >
                                <option value="all">Tous les produits</option>
                                <option value="box">Conteuse boîte à histoires</option>
                                <option value="audio">Histoires audio seules</option>
                            </select>
                        </div>

                        {/* 3. Filtre Thème */}
                        <div className="space-y-1.5">
                            <label htmlFor="filter-theme" className="text-xs font-body font-bold text-naaya-dark/80 flex items-center gap-1.5">
                                <Compass className="w-3.5 h-3.5 text-naaya-terracotta" /> Thème
                            </label>
                            <select 
                                id="filter-theme"
                                value={selectedTheme} 
                                onChange={(e) => setSelectedTheme(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-naaya-dark/15 text-xs sm:text-sm font-body font-normal text-naaya-dark bg-white focus:outline-none focus:border-naaya-terracotta cursor-pointer"
                            >
                                <option value="all">Tous les thèmes</option>
                                <option value="Espace">Espace</option>
                                <option value="Mystère">Mystère</option>
                                <option value="Histoire">Histoire</option>
                                <option value="Nature">Nature</option>
                            </select>
                        </div>

                        {/* 4. Filtre Moment */}
                        <div className="space-y-1.5">
                            <label htmlFor="filter-moment" className="text-xs font-body font-bold text-naaya-dark/80 flex items-center gap-1.5">
                                <SunMedium className="w-3.5 h-3.5 text-naaya-terracotta" /> Moment
                            </label>
                            <select 
                                id="filter-moment"
                                value={selectedMoment} 
                                onChange={(e) => setSelectedMoment(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-naaya-dark/15 text-xs sm:text-sm font-body font-normal text-naaya-dark bg-white focus:outline-none focus:border-naaya-terracotta cursor-pointer"
                            >
                                <option value="all">Tous les moments</option>
                                <option value="coucher">Rituel du coucher</option>
                                <option value="journee">Journée et jeu calme</option>
                                <option value="voyage">Trajets et voyage</option>
                            </select>
                        </div>

                        {/* 5. Filtre Durée */}
                        <div className="space-y-1.5">
                            <label htmlFor="filter-duration" className="text-xs font-body font-bold text-naaya-dark/80 flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-naaya-terracotta" /> Durée
                            </label>
                            <select 
                                id="filter-duration"
                                value={selectedDuration} 
                                onChange={(e) => setSelectedDuration(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-naaya-dark/15 text-xs sm:text-sm font-body font-normal text-naaya-dark bg-white focus:outline-none focus:border-naaya-terracotta cursor-pointer"
                            >
                                <option value="all">Toutes les durées</option>
                                <option value="courte">Courte (15 min et moins)</option>
                                <option value="moyenne">Moyenne (16 à 25 min)</option>
                                <option value="longue">Longue (plus de 25 min)</option>
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            {/* =================================================== */}
            {/* 3. GRILLE DES 4 HISTOIRES AUDIO                     */}
            {/* =================================================== */}
            <section 
                aria-labelledby="titre-catalogue-audio"
                className="px-4 lg:px-20 py-8 pb-16"
            >
                <div className="max-w-7xl mx-auto space-y-8">
                    
                    {/* En-tête de résultats */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 
                                id="titre-catalogue-audio" 
                                className="font-heading font-bold text-2xl sm:text-3xl text-naaya-dark"
                            >
                                Les contes audio naaya
                            </h2>
                            <p className="font-body font-normal text-xs sm:text-sm text-naaya-dark/70 mt-1">
                                Écoutez un extrait et découvrez les récits imaginés pour enrichir votre boîte à histoires.
                            </p>
                        </div>
                        <p className="text-sm font-body font-medium text-naaya-dark/60 hidden sm:block">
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
                                            {/* Couverture + Bouton d'apercu Audio */}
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
                                                    <span className="font-body font-bold text-[11px] uppercase tracking-wider">
                                                        {story.univers}
                                                    </span>
                                                </div>

                                                {/* Badge Âge */}
                                                <div className="absolute top-3 right-3 bg-naaya-dark/80 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[11px] font-bold z-10">
                                                    {story.ageRange}
                                                </div>

                                                {/* Bouton Play Écoute Directe */}
                                                <button
                                                    type="button"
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
                                                    <h3 className="font-heading font-bold text-lg leading-tight text-naaya-dark line-clamp-1">
                                                        {formatTitle(story.title)}
                                                    </h3>
                                                </Link>

                                                <p className="text-xs text-naaya-dark/70 font-body font-normal line-clamp-2">
                                                    {story.description}
                                                </p>

                                                <div className="flex items-center gap-3 text-xs text-naaya-dark/60 pt-1">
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
                                            <span className="font-body font-bold text-xl text-naaya-green">
                                                {formatPrice(story.price)}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => handleAddToCart({
                                                    id: story.id || story.slug,
                                                    name: story.title,
                                                    price: story.price,
                                                    image: story.cover_image,
                                                })}
                                                aria-label={`Ajouter ${story.title} au panier`}
                                                className={`${HAND_DRAWN_CTA_BASE} px-4 py-2.5 text-xs font-body font-bold flex items-center gap-1.5 shadow-sm ${
                                                    isAdded
                                                        ? 'bg-green-600 text-white'
                                                        : 'bg-naaya-green text-naaya-cream hover:bg-naaya-terracotta hover:text-white'
                                                }`}
                                            >
                                                <HandDrawnPillOutline strokeColor="#fffce8" />
                                                {isAdded ? (
                                                    <>
                                                        <Check className="relative z-10 w-4 h-4" />
                                                        <span className="relative z-10">Ajouté !</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShoppingCart className="relative z-10 w-4 h-4" />
                                                        <span className="relative z-10">Ajouter</span>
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
                            <h3 className="text-xl font-heading font-bold text-naaya-dark">
                                Aucun conte ne correspond à ces critères
                            </h3>
                            <p className="text-sm text-naaya-dark/70 font-body font-normal">
                                Essayez de modifier vos critères de filtrage pour explorer d&apos;autres contes audio.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedAge('all');
                                    setSelectedType('all');
                                    setSelectedTheme('all');
                                    setSelectedMoment('all');
                                    setSelectedDuration('all');
                                }}
                                className={`${HAND_DRAWN_CTA_BASE} inline-flex items-center justify-center px-6 py-2.5 bg-naaya-dark text-naaya-cream text-xs font-bold font-body`}
                            >
                                <HandDrawnPillOutline strokeColor="#fffce8" />
                                <span className="relative z-10">Réinitialiser les filtres</span>
                            </button>
                        </div>
                    )}

                </div>
            </section>

            {/* =================================================== */}
            {/* 4. TEXTE DE CATEGORIE : Guide de choix pour parents */}
            {/* =================================================== */}
            <section 
                aria-labelledby="titre-guide-choix"
                className="px-4 lg:px-20 py-10"
            >
                <div className="max-w-7xl mx-auto space-y-12">
                    
                    {/* Bloc 1 : Comment choisir la meilleure conteuse */}
                    <div className="space-y-6 max-w-5xl">
                        <div className="inline-flex items-center gap-2 text-naaya-terracotta text-xs font-body font-bold uppercase tracking-wider">
                            <BookOpen className="w-4 h-4" />
                            <span>Guide pour les parents</span>
                        </div>
                        
                        <h2 
                            id="titre-guide-choix"
                            className="font-heading text-xl sm:text-2xl md:text-3xl lg:text-[2.15rem] font-bold text-naaya-dark leading-snug md:whitespace-nowrap"
                        >
                            Comment choisir la meilleure conteuse enfant 3-8&nbsp;ans&nbsp;?
                        </h2>
                        
                        <p className="font-body font-normal text-base sm:text-lg text-naaya-dark/85 leading-relaxed">
                            Choisir une boîte à histoires adaptée à son enfant ressemble souvent à un véritable dilemme pour les parents. Entre l&apos;omniprésence des écrans dans notre quotidien et le désir de préserver des temps calmes, une conteuse sans écran apporte une alternative saine et bienveillante. Elle permet d&apos;éveiller la curiosité sans surcharger l&apos;attention des plus jeunes, en replaçant la voix au cœur de l&apos;expérience d&apos;écoute.
                        </p>
                    </div>

                    {/* Sous-sections H3 : Age et Moments de la journee */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        
                        {/* H3 : Age de l'enfant */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-naaya-dark/5 shadow-xs space-y-4">
                            <h3 className="font-heading text-xl font-bold text-naaya-dark flex items-center gap-2.5">
                                <Sparkles className="w-5 h-5 text-naaya-terracotta" />
                                <span>Choisir selon l&apos;âge de votre enfant</span>
                            </h3>
                            <p className="font-body font-normal text-sm sm:text-base text-naaya-dark/80 leading-relaxed">
                                Pour identifier la meilleure conteuse enfant 3-8 ans, l&apos;âge constitue le premier repère fondamental. Entre 3 et 5 ans, les tout-petits ont besoin d&apos;histoires courtes, rassurantes et rythmées par des mélodies douces qui soutiennent l&apos;apprentissage du langage et la reconnaissance des émotions. À partir de 6 à 8 ans, les enfants recherchent des récits plus élaborés, des quêtes captivantes et des intrigues qui stimulent leur réflexion personnelle, leur vocabulaire ainsi que leur ouverture sur le monde.
                            </p>
                        </div>

                        {/* H3 : Moments de la journee et rituel du coucher */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-naaya-dark/5 shadow-xs space-y-4">
                            <h3 className="font-heading text-xl font-bold text-naaya-dark flex items-center gap-2.5">
                                <Moon className="w-5 h-5 text-naaya-terracotta" />
                                <span>Adapter les récits aux moments de la journée</span>
                            </h3>
                            <p className="font-body font-normal text-sm sm:text-base text-naaya-dark/80 leading-relaxed">
                                Le moment de l&apos;écoute influence directement le choix du conte et l&apos;attention de l&apos;enfant. En journée ou pendant les trajets en voyage, les contes d&apos;aventure dynamiques stimulent la concentration et accompagnent les temps de jeu calme. En fin de journée, les histoires du soir audio enfant jouent un rôle essentiel de décompression. En éteignant les lumières vives et en s&apos;installant confortablement, l&apos;écoute partagée instaure un rituel du coucher calme enfant, où le timbre bienveillant de la voix apaise les tensions et guide naturellement vers l&apos;endormissement.
                            </p>
                        </div>

                    </div>

                    {/* Bloc 2 : Jouet sans onde et conteuse audio ecologique */}
                    <div className="bg-white rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 md:p-12 border border-naaya-dark/5 shadow-xs space-y-6">
                        <div className="inline-flex items-center gap-2 text-naaya-green text-xs font-body font-bold uppercase tracking-wider">
                            <Leaf className="w-4 h-4" />
                            <span>Santé &amp; écologie</span>
                        </div>

                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-naaya-dark leading-snug">
                            Une conteuse audio écologique pensée comme un jouet sans onde enfant
                        </h2>

                        <p className="font-body font-normal text-base sm:text-lg text-naaya-dark/85 leading-relaxed max-w-4xl">
                            La boîte à histoire enfant développée par naaya répond aux exigences éthiques des familles attentives à la santé de leur foyer. D&apos;un côté, il s&apos;agit d&apos;un jouet sans onde enfant lors de chaque phase d&apos;écoute : la boîte diffuse ses contenus de manière autonome, évitant toute émission d&apos;ondes continues dans la chambre de votre enfant. De l&apos;autre côté, notre démarche s&apos;appuie sur une conteuse audio écologique conçue en matériaux biosourcés. Nous avons fait le choix délibéré d&apos;une fabrication sans bois pour préserver les ressources forestières, tout en garantissant un objet robuste, léger et facile à prendre en main.
                        </p>
                    </div>

                    {/* Bloc 3 : Valeur ajoutee naaya & contes du monde */}
                    <div className="space-y-6 max-w-4xl">
                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-naaya-dark leading-snug">
                            Éveiller les esprits grâce aux contes du monde pour enfants
                        </h2>

                        <p className="font-body font-normal text-base sm:text-lg text-naaya-dark/85 leading-relaxed">
                            Au-delà de ses qualités techniques, la singularité de naaya s&apos;exprime dans la richesse de son catalogue narratif. En faisant la part belle aux contes du monde pour enfants, nous proposons une immersion poétique dans la diversité des cultures et des traditions orales du globe. Cette approche constitue une solution pratique pour tout parent cherchant comment éloigner son enfant des écrans de façon positive : la conteuse redonne toute sa liberté à l&apos;imagination active, laissant chaque enfant imaginer librement le visage des héros et les paysages traversés.
                        </p>
                    </div>

                    {/* =================================================== */}
                    {/* 5. MAILLAGE INTERNE & GUIDES A PARAITRE             */}
                    {/* =================================================== */}
                    <div className="bg-naaya-cream rounded-3xl p-6 sm:p-8 border border-naaya-border space-y-4">
                        <h3 className="font-heading text-lg sm:text-xl font-bold text-naaya-dark flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-naaya-terracotta" />
                            <span>Guides et conseils pour les parents</span>
                        </h3>
                        <p className="font-body font-normal text-xs sm:text-sm text-naaya-dark/80 leading-relaxed">
                            Retrouvez prochainement sur notre carnet de bord nos dossiers complets pour accompagner le quotidien des familles :
                        </p>
                        
                        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs sm:text-sm font-body font-medium text-naaya-dark">
                            <li className="bg-white px-4 py-3 rounded-2xl border border-naaya-dark/10 shadow-2xs">
                                <strong>Guide parental :</strong> comment éloigner son enfant des écrans
                            </li>
                            <li className="bg-white px-4 py-3 rounded-2xl border border-naaya-dark/10 shadow-2xs">
                                <strong>Sommeil serein :</strong> rituel du coucher calme enfant
                            </li>
                            <li className="bg-white px-4 py-3 rounded-2xl border border-naaya-dark/10 shadow-2xs">
                                <strong>Éveil culturel :</strong> contes du monde pour enfants
                            </li>
                        </ul>

                        <div className="pt-2">
                            <Link
                                href="/produits/boite-histoire-naaya/"
                                className="inline-flex items-center gap-2 text-naaya-terracotta font-body font-bold text-sm hover:underline"
                            >
                                <span>Consulter la présentation détaillée de la conteuse naaya</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>

                </div>
            </section>

            {/* =================================================== */}
            {/* 6. FORMULAIRE DE LISTE D'ATTENTE                    */}
            {/* =================================================== */}
            <div className="px-4 lg:px-20 py-8">
                <div className="max-w-7xl mx-auto">
                    <ShopWaitlistSection />
                </div>
            </div>

            {/* =================================================== */}
            {/* 7. QUESTIONS FREQUENTES (FAQ)                       */}
            {/* =================================================== */}
            <div className="px-4 lg:px-20 pb-20">
                <div className="max-w-7xl mx-auto">
                    <ShopFaqSection />
                </div>
            </div>

        </main>
    );
}
