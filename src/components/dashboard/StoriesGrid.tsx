'use client';

import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import Link from 'next/link';
// Remplacement des Material Icons par Lucide React
import { AlertCircle, Music2, ShoppingBag, Clock, PlayCircle } from 'lucide-react';

interface AudioData {
    id: string;
    slug?: string;
    titre: string;
    image_url: string;
    duree?: string;
    prix?: number;
}

function SkeletonCard() {
    return (
        <div className="flex flex-col bg-white rounded-xl p-4 shadow-sm animate-pulse">
            <div className="aspect-square w-full rounded-lg bg-gray-200 mb-4" />
            <div className="h-5 bg-gray-200 rounded mb-3 w-3/4" />
            <div className="h-10 bg-gray-100 rounded-full" />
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
                                titre: data.titre || data.title || 'Histoire sans titre',
                                image_url: data.image_url || data.cover_image || '/icon.png',
                                duree: data.duree || data.duration || '',
                                prix: data.prix ?? data.price,
                            } as AudioData;
                        }
                        return null;
                    });

                    const results = await Promise.all(audioPromises);
                    const validAudios = results.filter((a): a is AudioData => a !== null);
                    setPurchasedAudios(validAudios);
                    if (onStoriesLoaded) {
                        onStoriesLoaded(validAudios);
                    }
                } catch (err) {
                    console.error('Erreur chargement bibliothèque :', err);
                    setError('Impossible de charger votre bibliothèque. Veuillez réessayer.');
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                console.error('Erreur onSnapshot orders :', err);
                setError('Impossible de charger votre bibliothèque. Veuillez réessayer.');
                setLoading(false);
            }
        );

        return () => unsubscribeOrders();
    }, [user, onStoriesLoaded]);

    if (loading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
                <AlertCircle className="w-12 h-12 text-red-300" />
                <p className="text-red-500 font-medium">{error}</p>
            </div>
        );
    }

    if (purchasedAudios.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-6">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                    <Music2 className="w-10 h-10 text-primary/50" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-xl font-bold text-naaya-dark font-quicksand">Votre bibliothèque est vide</h3>
                    <p className="text-naaya-dark/60 max-w-sm">
                        Vous n&apos;avez pas encore d&apos;achats. Vos audios apparaîtront ici après validation du paiement.
                    </p>
                </div>
                <Link
                    href="https://my-naaya.com/boutique"
                    className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full font-bold text-sm hover:brightness-110 transition-all"
                >
                    <ShoppingBag className="w-4 h-4" />
                    Découvrir les histoires
                </Link>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {purchasedAudios.map((audio) => {
                const isSynced = syncedStoryIds.includes(audio.id);

                return (
                    <div key={audio.id} className="flex flex-col bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow group border border-naaya-dark/5">
                        <div className="aspect-square w-full rounded-xl bg-gray-100 mb-4 overflow-hidden relative">
                            <img
                                src={audio.image_url}
                                alt={audio.titre}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                            {/* Badge d'état de synchronisation avec la boîte naaya */}
                            <div className="absolute top-2.5 right-2.5">
                                {isSynced ? (
                                    <span className="inline-flex items-center gap-1 bg-green-500/90 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                                        <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                                        Sur la boîte
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 bg-amber-500/90 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                                        À transférer
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 flex-1">
                            <div>
                                <h4 className="text-base font-bold text-naaya-dark truncate font-quicksand">{audio.titre}</h4>
                                {audio.duree && (
                                    <p className="text-xs text-naaya-dark/50 flex items-center gap-1 mt-1">
                                        <Clock className="w-3.5 h-3.5" />
                                        {audio.duree}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-2 mt-auto pt-2">
                                {/* Bouton synchronisation individuelle de la boîte */}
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

                                <Link
                                    href={`/audio/${audio.slug || audio.id}/`}
                                    className="w-full bg-naaya-green text-white py-2.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 hover:brightness-110"
                                >
                                    <PlayCircle className="w-4 h-4" />
                                    Écouter l'extrait
                                </Link>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
