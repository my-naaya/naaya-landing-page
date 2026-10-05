import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

// ==========================================================
// Service de synchronisation de la boîte physique naaya
// Permet de gérer les histoires présentes sur la boîte de l'enfant
// ==========================================================

export interface BoxSyncState {
    boxName: string;
    isOnline: boolean;
    batteryLevel: number; // Pourcentage de batterie de la boîte (ex: 90)
    storageLimit: number; // Capacité max d'histoires sur la boîte (ex: 30)
    syncedStoryIds: string[]; // Liste des IDs des histoires transférées sur la boîte
    lastSyncedAt?: Date | null;
}

export const DEFAULT_BOX_STATE: BoxSyncState = {
    boxName: "Ma boîte naaya",
    isOnline: true,
    batteryLevel: 88,
    storageLimit: 30,
    syncedStoryIds: [],
    lastSyncedAt: null,
};

/**
 * Récupère l'état actuel de la boîte naaya depuis le document parent dans Firestore.
 */
export async function getBoxSyncState(userId: string): Promise<BoxSyncState> {
    if (!userId) return DEFAULT_BOX_STATE;

    try {
        const parentRef = doc(db, 'parents', userId);
        const parentSnap = await getDoc(parentRef);

        if (!parentSnap.exists()) {
            return DEFAULT_BOX_STATE;
        }

        const data = parentSnap.data();
        const boxData = data.boxSync;

        if (!boxData) {
            return DEFAULT_BOX_STATE;
        }

        let parsedDate: Date | null = null;
        if (boxData.lastSyncedAt instanceof Timestamp) {
            parsedDate = boxData.lastSyncedAt.toDate();
        } else if (boxData.lastSyncedAt?.seconds) {
            parsedDate = new Date(boxData.lastSyncedAt.seconds * 1000);
        } else if (typeof boxData.lastSyncedAt === 'string') {
            parsedDate = new Date(boxData.lastSyncedAt);
        }

        return {
            boxName: boxData.boxName || DEFAULT_BOX_STATE.boxName,
            isOnline: boxData.isOnline ?? DEFAULT_BOX_STATE.isOnline,
            batteryLevel: typeof boxData.batteryLevel === 'number' ? boxData.batteryLevel : DEFAULT_BOX_STATE.batteryLevel,
            storageLimit: typeof boxData.storageLimit === 'number' ? boxData.storageLimit : DEFAULT_BOX_STATE.storageLimit,
            syncedStoryIds: Array.isArray(boxData.syncedStoryIds) ? boxData.syncedStoryIds : [],
            lastSyncedAt: parsedDate,
        };
    } catch (error) {
        console.error("[BoxSync] Erreur lors de la récupération de l'état de la boîte :", error);
        return DEFAULT_BOX_STATE;
    }
}

/**
 * Synchronise l'ensemble des histoires de la bibliothèque sur la boîte naaya.
 */
export async function syncAllStoriesToBox(
    userId: string,
    allStoryIds: string[],
    boxName?: string
): Promise<BoxSyncState> {
    if (!userId) throw new Error("Utilisateur non authentifié.");

    const parentRef = doc(db, 'parents', userId);
    const updatedState = {
        boxName: boxName || DEFAULT_BOX_STATE.boxName,
        isOnline: true,
        batteryLevel: 92,
        storageLimit: DEFAULT_BOX_STATE.storageLimit,
        syncedStoryIds: allStoryIds,
        lastSyncedAt: serverTimestamp(),
    };

    try {
        await updateDoc(parentRef, {
            boxSync: updatedState,
        });
    } catch (err: any) {
        // Si le document parent n'existe pas encore, on le crée avec setDoc merge
        await setDoc(parentRef, { boxSync: updatedState }, { merge: true });
    }

    return {
        ...updatedState,
        lastSyncedAt: new Date(),
    };
}

/**
 * Ajoute ou retire une histoire spécifique de la boîte naaya.
 */
export async function toggleStorySyncOnBox(
    userId: string,
    storyId: string,
    currentSyncedIds: string[]
): Promise<{ isSynced: boolean; syncedStoryIds: string[] }> {
    if (!userId) throw new Error("Utilisateur non authentifié.");

    const isCurrentlySynced = currentSyncedIds.includes(storyId);
    let newSyncedIds: string[];

    if (isCurrentlySynced) {
        // Retirer de la boîte
        newSyncedIds = currentSyncedIds.filter((id) => id !== storyId);
    } else {
        // Ajouter sur la boîte
        newSyncedIds = [...currentSyncedIds, storyId];
    }

    const parentRef = doc(db, 'parents', userId);
    const updatePayload = {
        'boxSync.syncedStoryIds': newSyncedIds,
        'boxSync.lastSyncedAt': serverTimestamp(),
    };

    try {
        await updateDoc(parentRef, updatePayload);
    } catch (err: any) {
        await setDoc(parentRef, { boxSync: { syncedStoryIds: newSyncedIds, lastSyncedAt: serverTimestamp() } }, { merge: true });
    }

    return {
        isSynced: !isCurrentlySynced,
        syncedStoryIds: newSyncedIds,
    };
}

/**
 * Met à jour le nom personnalisé de la boîte naaya dans Firestore.
 */
export async function updateBoxName(
    userId: string,
    newName: string
): Promise<string> {
    if (!userId) throw new Error("Utilisateur non authentifié.");
    const cleanName = newName.trim() || DEFAULT_BOX_STATE.boxName;

    const parentRef = doc(db, 'parents', userId);
    const updatePayload = {
        'boxSync.boxName': cleanName,
    };

    try {
        await updateDoc(parentRef, updatePayload);
    } catch (err: any) {
        await setDoc(parentRef, { boxSync: { boxName: cleanName } }, { merge: true });
    }

    return cleanName;
}

