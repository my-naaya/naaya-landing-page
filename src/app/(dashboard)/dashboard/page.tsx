"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import StoriesGrid from '@/components/dashboard/StoriesGrid';
import SyncButton from '@/components/dashboard/SyncButton';
import BoxStatusCard from '@/components/dashboard/BoxStatusCard';
import { 
    getBoxSyncState, 
    syncAllStoriesToBox, 
    toggleStorySyncOnBox, 
    updateBoxName,
    BoxSyncState, 
    DEFAULT_BOX_STATE 
} from '@/services/boxSync';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { toast } from 'sonner';
import { BookOpen, Menu, Sparkles, CheckCircle2 } from 'lucide-react';

interface AudioStoryItem {
    id: string;
    slug?: string;
    titre: string;
    image_url: string;
    duree?: string;
    prix?: number;
}

export default function ClientPage() {
    const [user, setUser] = useState<User | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // État de la boîte naaya
    const [boxState, setBoxState] = useState<BoxSyncState>(DEFAULT_BOX_STATE);
    const [stories, setStories] = useState<AudioStoryItem[]>([]);
    
    // États d'exécution de la synchronisation
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncProgress, setSyncProgress] = useState(0);
    const [currentSyncStory, setCurrentSyncStory] = useState<string>('');

    // 1. Écoute de l'authentification et chargement de l'état de la boîte
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                try {
                    const state = await getBoxSyncState(currentUser.uid);
                    setBoxState(state);
                } catch (e) {
                    console.error("Erreur chargement état de la boîte naaya:", e);
                }
            } else {
                setBoxState(DEFAULT_BOX_STATE);
            }
        });
        return () => unsubscribe();
    }, []);

    // 2. Callback déclenché par StoriesGrid lorsque les histoires (achats + pack découverte) sont prêtes
    const handleStoriesLoaded = useCallback((loadedStories: AudioStoryItem[]) => {
        setStories(loadedStories);
    }, []);

    // Calcul du nombre d'histoires en attente de synchronisation sur la boîte
    const unsyncedCount = stories.filter(s => !boxState.syncedStoryIds.includes(s.id)).length;

    // 3. Déclenchement de la synchronisation complète de la boîte
    const handleSync = async () => {
        if (!user) {
            toast.error("Veuillez vous connecter pour synchroniser votre boîte naaya.");
            return;
        }

        if (stories.length === 0) {
            toast.info("Votre bibliothèque ne contient pas encore d'histoires à synchroniser.");
            return;
        }

        setIsSyncing(true);
        setSyncProgress(10);

        try {
            // Animation étape par étape avec les vrais titres d'histoires
            const allStoryIds = stories.map(s => s.id);
            for (let i = 0; i < stories.length; i++) {
                setCurrentSyncStory(stories[i].titre);
                const progress = Math.round(((i + 1) / stories.length) * 90);
                setSyncProgress(progress);
                // Pause fluide pour simuler la transmission sécurisée vers la boîte
                await new Promise(resolve => setTimeout(resolve, 450));
            }

            // Enregistrement réel dans Firestore
            const updated = await syncAllStoriesToBox(user.uid, allStoryIds, boxState.boxName);
            setBoxState(updated);
            setSyncProgress(100);

            await new Promise(resolve => setTimeout(resolve, 300));
            toast.success("✨ Synchronisation terminée avec succès ! Vos contes sont prêts sur votre boîte naaya.");
        } catch (error: any) {
            console.error("Erreur synchronisation boîte :", error);
            toast.error("Impossible de finaliser la synchronisation. Veuillez vérifier votre connexion.");
        } finally {
            setIsSyncing(false);
            setCurrentSyncStory('');
            setSyncProgress(0);
        }
    };

    // 4. Déclenchement d'un ajout ou retrait unitaire d'une histoire sur la boîte
    const handleToggleSyncStory = async (storyId: string) => {
        if (!user) {
            toast.error("Veuillez vous connecter pour gérer le contenu de votre boîte.");
            return;
        }

        try {
            const { isSynced, syncedStoryIds } = await toggleStorySyncOnBox(
                user.uid, 
                storyId, 
                boxState.syncedStoryIds
            );

            setBoxState(prev => ({
                ...prev,
                syncedStoryIds,
                lastSyncedAt: new Date(),
            }));

            if (isSynced) {
                toast.success("✅ Histoire ajoutée à votre boîte naaya !");
            } else {
                toast.info("Histoire retirée de votre boîte naaya.");
            }
        } catch (error) {
            console.error("Erreur modification histoire sur la boîte :", error);
            toast.error("Une erreur est survenue lors de la mise à jour de la boîte.");
        }
    };

    // 5. Renommage personnalisé de la boîte naaya
    const handleUpdateBoxName = async (newName: string) => {
        if (!user) {
            toast.error("Veuillez vous connecter pour renommer votre boîte.");
            return;
        }

        try {
            const updatedName = await updateBoxName(user.uid, newName);
            setBoxState(prev => ({
                ...prev,
                boxName: updatedName,
            }));
            toast.success(`✨ La boîte s'appelle désormais "${updatedName}" !`);
        } catch (error) {
            console.error("Erreur renommage boîte :", error);
            toast.error("Impossible de renommer la boîte.");
        }
    };

    return (
        <div className="flex flex-1 bg-[#fdfdfd] text-[#1a281f] min-h-screen">
            {/* Sidebar de navigation */}
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Zone de contenu principale */}
            <main className="flex-1 transition-all duration-300 bg-[#fdfdfd] flex justify-center">
                <div className="w-full max-w-[72rem] mx-auto px-4 sm:px-6 py-8">

                    {/* Header Mobile avec Menu Burger */}
                    <div className="md:hidden flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2.5">
                            <div className="bg-naaya-terracotta size-8 rounded-full flex items-center justify-center shadow-xs">
                                <BookOpen className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-lg font-bold font-quicksand text-naaya-dark">naaya</span>
                            <span className="text-xs text-naaya-dark/60 font-medium">Espace Famille</span>
                        </div>
                        <button 
                            type="button"
                            onClick={() => setIsSidebarOpen(true)} 
                            className="p-2 text-naaya-dark hover:text-naaya-terracotta transition-colors"
                            aria-label="Ouvrir le menu de navigation"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                    </div>

                    {/* En-tête de la page Bibliothèque & Action de Synchronisation */}
                    <div className="flex flex-col items-start md:items-center text-left md:text-center gap-4 mb-8 w-full">
                        <div className="flex flex-col gap-1 items-start md:items-center">
                            <h1 className="text-3xl md:text-4xl font-extrabold text-naaya-dark tracking-tight font-quicksand">
                                Ma bibliothèque
                            </h1>
                            <p className="text-naaya-dark/70 font-medium text-sm md:text-base">
                                Gérez vos histoires audio et synchronisez votre boîte à contes <strong>naaya</strong>.
                            </p>
                        </div>
                        <SyncButton 
                            isSyncing={isSyncing} 
                            onSync={handleSync} 
                            unsyncedCount={unsyncedCount}
                        />
                    </div>

                    {/* Carte d'état réel de la boîte physique naaya avec renommage */}
                    <BoxStatusCard 
                        boxState={boxState} 
                        totalStoriesCount={stories.length}
                        isSyncing={isSyncing}
                        onUpdateBoxName={handleUpdateBoxName}
                    />

                    {/* Section interactive : Progression du transfert en cours */}
                    {isSyncing && (
                        <div className="mb-10 animate-fade-in">
                            <h2 className="text-xl font-bold mb-4 text-naaya-dark/80 flex items-center gap-2 font-quicksand">
                                <span className="relative flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-naaya-terracotta opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-naaya-terracotta"></span>
                                </span>
                                Transfert en cours vers la boîte naaya
                            </h2>
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-naaya-terracotta/20 flex items-center gap-6 max-w-2xl">
                                <div className="relative size-20 shrink-0 bg-naaya-cream rounded-xl flex items-center justify-center border border-naaya-terracotta/10">
                                    <Sparkles className="w-8 h-8 text-naaya-terracotta animate-pulse" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="truncate pr-4">
                                            <h3 className="text-base font-bold font-quicksand text-naaya-dark truncate">
                                                {currentSyncStory || "Préparation des fichiers audio..."}
                                            </h3>
                                            <p className="text-xs text-naaya-dark/50">
                                                Envoi des données vers la carte mémoire...
                                            </p>
                                        </div>
                                        <span className="text-naaya-terracotta font-bold text-sm shrink-0">
                                            {syncProgress}%
                                        </span>
                                    </div>
                                    {/* Barre de progression réelle */}
                                    <div className="w-full bg-naaya-cream rounded-full h-2 overflow-hidden border border-naaya-dark/5">
                                        <div 
                                            className="bg-naaya-terracotta h-2 rounded-full transition-all duration-300" 
                                            style={{ width: `${syncProgress}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Grille des histoires avec badges et actions unitaires */}
                    <div className="mt-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold font-quicksand text-naaya-dark">
                                Mes contes ({stories.length})
                            </h2>
                            {boxState.lastSyncedAt && (
                                <span className="text-xs text-naaya-dark/50 hidden sm:inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                                    {boxState.syncedStoryIds.length} histoire{boxState.syncedStoryIds.length > 1 ? 's' : ''} sur la boîte
                                </span>
                            )}
                        </div>
                        <StoriesGrid 
                            syncedStoryIds={boxState.syncedStoryIds}
                            onToggleSync={handleToggleSyncStory}
                            onStoriesLoaded={handleStoriesLoaded}
                        />
                    </div>

                </div>
            </main>
        </div>
    );
}
