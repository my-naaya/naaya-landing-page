import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
    DEFAULT_BOX_STATE, 
    getBoxSyncState, 
    syncAllStoriesToBox, 
    toggleStorySyncOnBox,
    updateBoxName 
} from '@/services/boxSync';

// Mock Firebase Firestore
vi.mock('@/lib/firebase', () => ({
    db: {},
}));

vi.mock('firebase/firestore', () => {
    return {
        doc: vi.fn((_db, _col, id) => ({ id })),
        getDoc: vi.fn(),
        updateDoc: vi.fn(),
        setDoc: vi.fn(),
        serverTimestamp: vi.fn(() => ({ seconds: 1234567890 })),
        Timestamp: class MockTimestamp {
            seconds: number;
            constructor(seconds: number) { this.seconds = seconds; }
            toDate() { return new Date(this.seconds * 1000); }
        },
    };
});

import { getDoc, updateDoc, setDoc } from 'firebase/firestore';

describe('Box Synchronization Service (naaya)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('fournit les valeurs par défaut de la boîte naaya', () => {
        expect(DEFAULT_BOX_STATE.boxName).toBe('Ma boîte naaya');
        expect(DEFAULT_BOX_STATE.isOnline).toBe(true);
        expect(DEFAULT_BOX_STATE.storageLimit).toBe(30);
        expect(DEFAULT_BOX_STATE.batteryLevel).toBeGreaterThan(50);
        expect(DEFAULT_BOX_STATE.syncedStoryIds).toEqual([]);
    });

    it('retourne DEFAULT_BOX_STATE si aucun userId n\'est fourni', async () => {
        const state = await getBoxSyncState('');
        expect(state).toEqual(DEFAULT_BOX_STATE);
    });

    it('retourne l\'état de la boîte extrait de Firestore si existant', async () => {
        (getDoc as any).mockResolvedValueOnce({
            exists: () => true,
            data: () => ({
                boxSync: {
                    boxName: 'Boîte de Maya',
                    isOnline: true,
                    batteryLevel: 95,
                    storageLimit: 30,
                    syncedStoryIds: ['story-1', 'story-2'],
                    lastSyncedAt: { seconds: 1700000000 },
                },
            }),
        });

        const state = await getBoxSyncState('user-123');
        expect(state.boxName).toBe('Boîte de Maya');
        expect(state.syncedStoryIds).toEqual(['story-1', 'story-2']);
        expect(state.batteryLevel).toBe(95);
        expect(state.lastSyncedAt).toBeInstanceOf(Date);
    });

    it('enregistre la synchronisation complète de toutes les histoires', async () => {
        (updateDoc as any).mockResolvedValueOnce(undefined);

        const result = await syncAllStoriesToBox('user-123', ['story-1', 'story-2', 'story-3'], 'Boîte de Maya');
        expect(result.syncedStoryIds).toEqual(['story-1', 'story-2', 'story-3']);
        expect(result.boxName).toBe('Boîte de Maya');
        expect(updateDoc).toHaveBeenCalled();
    });

    it('ajoute une histoire sur la boîte si elle n\'était pas encore synchronisée', async () => {
        (updateDoc as any).mockResolvedValueOnce(undefined);

        const result = await toggleStorySyncOnBox('user-123', 'story-new', ['story-1']);
        expect(result.isSynced).toBe(true);
        expect(result.syncedStoryIds).toEqual(['story-1', 'story-new']);
        expect(updateDoc).toHaveBeenCalled();
    });

    it('retire une histoire de la boîte si elle était déjà synchronisée', async () => {
        (updateDoc as any).mockResolvedValueOnce(undefined);

        const result = await toggleStorySyncOnBox('user-123', 'story-1', ['story-1', 'story-2']);
        expect(result.isSynced).toBe(false);
        expect(result.syncedStoryIds).toEqual(['story-2']);
        expect(updateDoc).toHaveBeenCalled();
    });

    it('met à jour le nom personnalisé de la boîte dans Firestore', async () => {
        (updateDoc as any).mockResolvedValueOnce(undefined);

        const newName = await updateBoxName('user-123', 'Boîte Magique de Léa');
        expect(newName).toBe('Boîte Magique de Léa');
        expect(updateDoc).toHaveBeenCalled();
    });

    it('utilise le nom par défaut si une chaîne vide est fournie', async () => {
        (updateDoc as any).mockResolvedValueOnce(undefined);

        const newName = await updateBoxName('user-123', '   ');
        expect(newName).toBe(DEFAULT_BOX_STATE.boxName);
        expect(updateDoc).toHaveBeenCalled();
    });
});

