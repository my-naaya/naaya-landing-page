'use client';

// =============================================
// StoriesGrid — Bibliothèque personnelle de l'utilisateur
// =============================================
// Ce composant :
// 1. Écoute en temps réel (onSnapshot) la collection "orders" dans Firestore
// 2. Filtre les commandes où customer_id == UID de l'utilisateur connecté ET status == "paid"
// 3. Pour chaque commande payée, charge les données audio depuis la collection "audios"
// 4. Affiche chaque audio acheté avec son image et un lien vers la page d'écoute
// 5. Affiche un message si la bibliothèque est vide
// =============================================

import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import Link from 'next/link';

// ── Type d'un audio chargé depuis Firestore ──
interface AudioData {
    id: string;       // ID du document dans la collection "audios"
    titre: string;    // Titre de l'histoire
    image_url: string; // URL de l'image de couverture
    duree?: string;   // Durée lisible (ex : "15 minutes")
    prix?: number;    // Prix (pour affichage optionnel)
}

// ── Squelette de chargement (animation d'attente) ──
function SkeletonCard() {
    return (
        <div className="flex flex-col bg-white rounded-xl p-4 shadow-sm animate-pulse">
            <div className="aspect-square w-full rounded-lg bg-gray-200 mb-4" />
            <div className="h-5 bg-gray-200 rounded mb-3 w-3/4" />
            <div className="h-10 bg-gray-100 rounded-full" />
        </div>
    );
}

export default function StoriesGrid() {
    // ── État utilisateur connecté ──
    const [user, setUser] = useState<User | null>(null);

    // ── Liste des audios achetés (chargés depuis Firestore) ──
    const [purchasedAudios, setPurchasedAudios] = useState<AudioData[]>([]);

    // ── États de chargement et d'erreur ──
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // ── Étape 1 : Observer l'état de connexion de l'utilisateur ──
    useEffect(() => {
        // onAuthStateChanged écoute les changements d'état de connexion Firebase Auth
        const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser);
            // Si l'utilisateur se déconnecte, vider la bibliothèque
            if (!firebaseUser) {
                setPurchasedAudios([]);
                setLoading(false);
            }
        });

        // Nettoyage : arrêter l'écoute quand le composant est démonté
        return () => unsubscribeAuth();
    }, []);

    // ── Étape 2 : Quand l'utilisateur est connecté, écouter ses commandes payées ──
    useEffect(() => {
        // Si pas d'utilisateur, on ne fait rien
        if (!user) return;

        setLoading(true);
        setError(null);

        // ── Requête Firestore temps réel ──
        // On cherche dans "orders" les documents où :
        // - customer_id correspond à l'UID de l'utilisateur connecté
        // - status est égal à "paid" (commande validée)
        const ordersQuery = query(
            collection(db, 'orders'),
            where('customer_id', '==', user.uid),
            where('status', '==', 'paid')
        );

        // onSnapshot écoute les changements en temps réel :
        // Si un nouveau document "paid" est ajouté → la bibliothèque se met à jour automatiquement
        const unsubscribeOrders = onSnapshot(
            ordersQuery,
            async (snapshot) => {
                try {
                    // ── Étape 3 : Récupérer les IDs des audios depuis les commandes ──
                    // Chaque commande contient un tableau "items" avec "product_id"
                    // On extrait tous les product_id uniques pour éviter les doublons
                    const audioIds = new Set<string>();

                    snapshot.docs.forEach((orderDoc) => {
                        const orderData = orderDoc.data();
                        // items est un tableau d'objets : [{ product_id: "xxx", ... }]
                        if (Array.isArray(orderData.items)) {
                            orderData.items.forEach((item: { product_id?: string }) => {
                                if (item.product_id) {
                                    audioIds.add(item.product_id);
                                }
                            });
                        }
                    });

                    // ── Étape 4 : Charger les données de chaque audio depuis Firestore ──
                    // On charge en parallèle tous les audios achetés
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
                        // Si l'audio n'existe plus dans Firestore, on l'ignore
                        return null;
                    });

                    // Attendre que tous les chargements soient terminés
                    const results = await Promise.all(audioPromises);

                    // Filtrer les null (audios introuvables) et mettre à jour l'état
                    setPurchasedAudios(results.filter((a): a is AudioData => a !== null));
                } catch (err) {
                    console.error('Erreur chargement bibliothèque :', err);
                    setError('Impossible de charger votre bibliothèque. Veuillez réessayer.');
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                // Erreur de l'écoute Firestore (ex: règles de sécurité)
                console.error('Erreur onSnapshot orders :', err);
                setError('Impossible de charger votre bibliothèque. Veuillez réessayer.');
                setLoading(false);
            }
        );

        // Nettoyage : arrêter l'écoute quand le composant est démonté ou user change
        return () => unsubscribeOrders();
    }, [user]);

    // ── Affichage pendant le chargement (squelettes animés) ──
    if (loading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => (
                    <SkeletonCard key={i} />
                ))}
            </div>
        );
    }

    // ── Affichage en cas d'erreur ──
    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
                <span className="material-symbols-outlined text-5xl text-red-300">error</span>
                <p className="text-red-500 font-medium">{error}</p>
            </div>
        );
    }

    // ── Affichage si la bibliothèque est vide ──
    if (purchasedAudios.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-6">
                {/* Icône décorative */}
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-primary/50">
                        library_music
                    </span>
                </div>
                {/* Message principal */}
                <div className="space-y-2">
                    <h3 className="text-xl font-bold text-naaya-dark font-quicksand">
                        Votre bibliothèque est vide
                    </h3>
                    <p className="text-naaya-dark/60 max-w-sm">
                        Vous n&apos;avez pas encore d&apos;achats. Vos audios apparaîtront ici après
                        validation du paiement.
                    </p>
                </div>
                {/* Bouton vers la boutique */}
                <Link
                    href="https://my-naaya.com/boutique"
                    className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full font-bold text-sm hover:brightness-110 transition-all"
                >
                    <span className="material-symbols-outlined text-base">storefront</span>
                    Découvrir les histoires
                </Link>
            </div>
        );
    }

    // ── Affichage de la bibliothèque avec les audios achetés ──
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {purchasedAudios.map((audio) => (
                <div
                    key={audio.id}
                    className="flex flex-col bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow group"
                >
                    {/* Image de couverture */}
                    <div className="aspect-square w-full rounded-lg bg-gray-100 mb-4 overflow-hidden relative">
                        <img
                            src={audio.image_url}
                            alt={audio.titre}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                                // Si l'image ne charge pas, afficher une icône placeholder
                                (e.target as HTMLImageElement).style.display = 'none';
                            }}
                        />
                    </div>

                    {/* Titre et métadonnées */}
                    <div className="flex flex-col gap-3 flex-1">
                        <div>
                            <h4 className="text-base font-bold text-naaya-dark truncate font-quicksand">
                                {audio.titre}
                            </h4>
                            {/* Durée (si disponible) */}
                            {audio.duree && (
                                <p className="text-xs text-naaya-dark/50 flex items-center gap-1 mt-1">
                                    <span className="material-symbols-outlined text-sm">schedule</span>
                                    {audio.duree}
                                </p>
                            )}
                        </div>

                        {/* Bouton Écouter → redirige vers la page audio */}
                        <Link
                            href={`/audios/?id=${audio.id}`}
                            className="w-full bg-primary text-white py-3 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-2 hover:brightness-110 mt-auto"
                        >
                            <span className="material-symbols-outlined text-base">play_circle</span>
                            Écouter
                        </Link>
                    </div>
                </div>
            ))}
        </div>
    );
}
