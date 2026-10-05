'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import Link from 'next/link';
import { 
    AlertCircle, 
    Music2, 
    ShoppingBag, 
    Clock, 
    Play, 
    Pause, 
    Sparkles, 
    Gift,
    CheckCircle2,
    Volume2
} from 'lucide-react';

export interface AudioData {
    id: string;
    slug?: string;
    titre: string;
    image_url: string;
    duree?: string;
    prix?: number;
    preview_url?: string;
    isDiscoveryPack?: boolean;
}

// ── 3 Histoires du Pack Découverte offert d'office avec chaque boîte naaya ──
export const DISCOVERY_PACK_STORIES: AudioData[] = [
    {
        id: 'le-chevalier-de-naaya',
        slug: 'le-chevalier-de-naaya',
        titre: "Le Chevalier de naaya",
        image_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuBKS7tL4Ua6L9DyBkflWkRu2FCXDXYPrCmXdvJkC6aUH2Rv7-HjRAnCFQ5TrzJuJ0wiiEimXhLmwEjIw1nP56wdJTVM7m-MGnyoPD9w-nGMfR4s63DVapsd4HZFDjBawWAmGTBO_3KorAxnVg56DrsR4FwbQ_1AGpCfo_6di7HXWhx5l6MAhwVeUlrjWLgdMqZOQMJ_X1vulp28WBSZxokQNzispQ9XxuFln3GYmlMjoQ-6auzl6jPkslGWmqML0RP7LtZIgRKZAGs7",
        duree: "12 min",
        preview_url: "https://actions.google.com/sounds/v1/ambiences/forest_day.ogg",
        isDiscoveryPack: true,
    },
    {
        id: 'la-foret-des-songes',
        slug: 'la-foret-des-songes',
        titre: "La Forêt des Songes",
        image_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuCnqoYvMo2fWEFeJuA9KIyAIx5CUY0o1jgSTS3CLvr5I-ZNRUugkwhrtneJoczKKmQ7BdeSoeu4PAgNVzHjC95lSbt9ioYzuajjA-tyh2I7MNloYaSTC8rotGBf8jWVYWzPRuWoiMSy1GybQyhwfWYeJIHWQtj8mHbKdEHrbCYPOeMuNrP0yTVfMk3yRUkgSq6GBvZYsxKvvZtjyApRBQ9iL7wncqEeLw52dagEECM7m0IzQl6ZQuB87etHPxUonxjY8UkK5enHTfwP",
        duree: "10 min",
        preview_url: "https://actions.google.com/sounds/v1/ambiences/outdoor_water_fountain.ogg",
        isDiscoveryPack: true,
    },
    {
        id: 'voyage-intergalactique',
        slug: 'voyage-intergalactique',
        titre: "Voyage Intergalactique",
        image_url: "https://lh3.googleusercontent.com/aida-public/AB6AXuBvnY0oIcrQb-Nu_tKDAv_ZuA070w4BROnxoCsTioG9k1CjUCvPTqiaBLl7flT5FgRG7bo9-0RxflC7edwBV43DW_ESk5bW6MqDrVUD4TsKQiJ6vWNzG8F-9vj2oJMkQ3Sahq_Dmuxg2zXY-ovmXPcOKRkmtl8Ddy4LlcbFn43KQ1VtNxJWiXQpWE_bP0lkS9sQdZtpLz1IZDo9Me1Xe8vBb2NbomoUXosaqZsw80WPh63CgwgZZpGRxNxp8hNfE371gH7lNy-3TRLo",
        duree: "15 min",
        preview_url: "https://actions.google.com/sounds/v1/ambiences/nighttime_in_the_woods.ogg",
        isDiscoveryPack: true,
    }
];

function SkeletonCard() {
    return (
        <div className="flex flex-col bg-white rounded-2xl p-4 border border-naaya-dark/5 shadow-xs animate-pulse">
            <div className="aspect-square w-full rounded-xl bg-gray-200 mb-4" />
            <div className="h-5 bg-gray-200 rounded mb-2 w-3/4" />
            <div className="h-4 bg-gray-100 rounded mb-4 w-1/3" />
            <div className="h-9 bg-gray-100 rounded-full mt-auto" />
        </div>
    );
}

interface StoriesGridProps {
    syncedStoryIds?: string[];
    onToggleSync?: (storyId: string) => void;
    onStoriesLoaded?: (stories: AudioData[]) => void;
}

export default function StoriesGrid({
    syncedStoryIds = [],
    onToggleSync,
    onStoriesLoaded,
}: StoriesGridProps) {
    const [user, setUser] = useState<User | null>(null);
    const [purchasedAudios, setPurchasedAudios] = useState<AudioData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // ── Mini-Lecteur audio d'aperçu direct ──
    const [playingStoryId, setPlayingStoryId] = useState<string | null>(null);
    const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

    // Arrêt de l'audio au démontage du composant
    useEffect(() => {
        return () => {
            if (audioPlayerRef.current) {
                audioPlayerRef.current.pause();
                audioPlayerRef.current = null;
            }
        };
    }, []);

    // Gestion de lecture/pause d'un extrait audio
    const handleTogglePlay = (story: AudioData) => {
        if (playingStoryId === story.id) {
            audioPlayerRef.current?.pause();
            setPlayingStoryId(null);
            return;
        }

        if (audioPlayerRef.current) {
            audioPlayerRef.current.pause();
        }

        const previewSrc = story.preview_url || "https://actions.google.com/sounds/v1/ambiences/forest_day.ogg";
        const newAudio = new Audio(previewSrc);
        audioPlayerRef.current = newAudio;

        newAudio.play()
            .then(() => {
                setPlayingStoryId(story.id);
            })
            .catch((err) => {
                console.warn("[StoriesGrid] Lecture audio impossible :", err);
                setPlayingStoryId(null);
            });

        newAudio.onended = () => setPlayingStoryId(null);
        newAudio.onerror = () => setPlayingStoryId(null);
    };

    // Écoute de l'authentification
    useEffect(() => {
        const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser);
            if (!firebaseUser) {
                setPurchasedAudios([]);
                setLoading(false);
            }
        });
        return () => unsubscribeAuth();
    }, []);

    // Chargement des commandes payées de l'utilisateur
    useEffect(() => {
        if (!user) return;
        setLoading(true);
        setError(null);

        const ordersQuery = query(
            collection(db, 'orders'),
            where('parentId', '==', user.uid),
            where('status', '==', 'paid')
        );

        const unsubscribeOrders = onSnapshot(
            ordersQuery,
            async (snapshot) => {
                try {
                    const audioIds = new Set<string>();
                    snapshot.docs.forEach((orderDoc) => {
                        const orderData = orderDoc.data();
                        if (Array.isArray(orderData.items)) {
                            orderData.items.forEach((item: { product_id?: string; id?: string }) => {
                                const id = item.product_id || item.id;
                                if (id) audioIds.add(id);
                            });
                        }
                    });

                    const audioPromises = Array.from(audioIds).map(async (audioId) => {
                        const audioRef = doc(db, 'audios', audioId);
                        const audioSnap = await getDoc(audioRef);
                        if (audioSnap.exists()) {
                            const data = audioSnap.data();
                            return {
                                id: audioId,
                                slug: data.slug || audioId,
                                titre: data.titre || data.title || 'Histoire sans titre',
                                image_url: data.image_url || data.cover_image || '/icon.png',
                                duree: data.duree || data.duration || '',
                                prix: data.prix ?? data.price,
                                preview_url: data.preview_url || data.extrait_url,
                                isDiscoveryPack: false,
                            } as AudioData;
                        }
                        return null;
                    });

                    const results = await Promise.all(audioPromises);
                    const validAudios = results.filter((a): a is AudioData => a !== null);
                    setPurchasedAudios(validAudios);
                } catch (err) {
                    console.error('Erreur chargement bibliothèque :', err);
                    setError('Impossible de charger vos achats.');
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                console.error('Erreur onSnapshot orders :', err);
                setError('Impossible de charger votre bibliothèque.');
                setLoading(false);
            }
        );

        return () => unsubscribeOrders();
    }, [user]);

    // Liste complète des histoires : Achats réels + Pack Découverte offert d'office
    const allStories = useMemo(() => {
        const purchasedIds = new Set(purchasedAudios.map(a => a.id));
        const nonDuplicateDiscovery = DISCOVERY_PACK_STORIES.filter(d => !purchasedIds.has(d.id));
        return [...purchasedAudios, ...nonDuplicateDiscovery];
    }, [purchasedAudios]);

    // Signaler au parent quand la liste change
    useEffect(() => {
        if (onStoriesLoaded && allStories.length > 0) {
            onStoriesLoaded(allStories);
        }
    }, [allStories, onStoriesLoaded]);

    if (loading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center gap-4 bg-white rounded-2xl border border-red-100 p-8">
                <AlertCircle className="w-10 h-10 text-red-400" />
                <p className="text-red-600 font-medium text-sm">{error}</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Bannière de bienvenue Pack Découverte (si aucun achat supplémentaire encore) */}
            {purchasedAudios.length === 0 && (
                <div className="bg-gradient-to-r from-naaya-yellow/30 via-naaya-cream to-naaya-yellow/20 rounded-2xl p-5 md:p-6 border border-naaya-yellow/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="size-11 rounded-xl bg-naaya-terracotta text-white flex items-center justify-center shrink-0 shadow-xs">
                            <Gift className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-bold font-quicksand text-naaya-dark">
                                    Pack Découverte offert
                                </h3>
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-naaya-green/10 text-naaya-green">
                                    Inclus
                                </span>
                            </div>
                            <p className="text-xs text-naaya-dark/70 mt-0.5">
                                Ces 3 contes sont prévus avec votre boîte <strong>naaya</strong>. Vous pouvez les écouter et les transférer dès maintenant !
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/boutique"
                        className="inline-flex items-center gap-2 bg-naaya-green text-naaya-cream px-5 py-2.5 rounded-full font-bold text-xs hover:bg-naaya-green/90 transition-all shrink-0 shadow-xs"
                    >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Explorer le catalogue
                    </Link>
                </div>
            )}

            {/* Grille des histoires */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {allStories.map((audio) => {
                    const isSynced = syncedStoryIds.includes(audio.id);
                    const isPlaying = playingStoryId === audio.id;

                    return (
                        <div 
                            key={audio.id} 
                            className={`flex flex-col bg-white rounded-2xl p-4 shadow-xs hover:shadow-md transition-all duration-300 group border ${
                                isPlaying ? 'border-naaya-terracotta/40 ring-2 ring-naaya-terracotta/10' : 'border-naaya-dark/5'
                            }`}
                        >
                            {/* Couverture avec badges et bouton play aperçu */}
                            <div className="aspect-square w-full rounded-xl bg-naaya-cream/80 mb-3.5 overflow-hidden relative">
                                <img
                                    src={audio.image_url}
                                    alt={audio.titre}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    onError={(e) => { 
                                        (e.target as HTMLImageElement).src = '/assets/placeholder.webp'; 
                                    }}
                                />

                                {/* Badge Pack Découverte ou Achat */}
                                <div className="absolute top-2.5 left-2.5">
                                    {audio.isDiscoveryPack ? (
                                        <span className="inline-flex items-center gap-1 bg-naaya-yellow text-naaya-dark text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                                            <Sparkles className="w-3 h-3 text-naaya-terracotta" />
                                            Offert
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 bg-white/90 text-naaya-dark text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                                            Acheté
                                        </span>
                                    )}
                                </div>

                                {/* Badge d'état de transfert sur la boîte naaya */}
                                <div className="absolute top-2.5 right-2.5">
                                    {isSynced ? (
                                        <span className="inline-flex items-center gap-1 bg-green-600/90 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                                            Sur la boîte
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 bg-naaya-dark/60 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-full shadow-xs">
                                            À transférer
                                        </span>
                                    )}
                                </div>

                                {/* Bouton de lecture rapide de l'extrait en surimpression */}
                                <button
                                    type="button"
                                    onClick={() => handleTogglePlay(audio)}
                                    aria-label={isPlaying ? "Mettre en pause l'extrait" : "Écouter l'extrait"}
                                    title={isPlaying ? "Mettre en pause" : "Écouter un extrait"}
                                    className={`absolute inset-0 m-auto size-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-md ${
                                        isPlaying 
                                            ? 'bg-naaya-terracotta text-white scale-110' 
                                            : 'bg-white/90 text-naaya-dark opacity-90 sm:opacity-0 group-hover:opacity-100 hover:scale-110 hover:bg-white'
                                    }`}
                                >
                                    {isPlaying ? (
                                        <Pause className="w-5 h-5 fill-current" />
                                    ) : (
                                        <Play className="w-5 h-5 ml-0.5 fill-current" />
                                    )}
                                </button>
                            </div>

                            {/* Titre et détails */}
                            <div className="flex flex-col gap-2.5 flex-1">
                                <div>
                                    <h4 className="text-base font-bold text-naaya-dark truncate font-quicksand">
                                        {audio.titre}
                                    </h4>
                                    <div className="flex items-center justify-between text-xs text-naaya-dark/60 mt-1">
                                        {audio.duree && (
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3.5 h-3.5" />
                                                {audio.duree}
                                            </span>
                                        )}
                                        {isPlaying && (
                                            <span className="flex items-center gap-1 text-naaya-terracotta font-bold animate-pulse text-[11px]">
                                                <Volume2 className="w-3.5 h-3.5" />
                                                Lecture...
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Actions sur la boîte */}
                                <div className="flex flex-col gap-2 mt-auto pt-2">
                                    {onToggleSync && (
                                        <button
                                            type="button"
                                            onClick={() => onToggleSync(audio.id)}
                                            className={`w-full py-2 px-3 rounded-full text-xs font-bold transition-all border ${
                                                isSynced
                                                    ? 'bg-naaya-cream/80 text-naaya-dark/70 border-naaya-dark/15 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                                                    : 'bg-naaya-terracotta/10 text-naaya-terracotta border-naaya-terracotta/30 hover:bg-naaya-terracotta hover:text-white'
                                            }`}
                                        >
                                            {isSynced ? 'Retirer de la boîte' : 'Charger sur la boîte'}
                                        </button>
                                    )}

                                    {/* Lien vers la fiche de l'histoire */}
                                    <Link
                                        href={`/audio/${audio.slug || audio.id}/`}
                                        className="text-center text-[11px] font-bold text-naaya-dark/60 hover:text-naaya-terracotta transition-colors py-1"
                                    >
                                        Voir la fiche complète →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
