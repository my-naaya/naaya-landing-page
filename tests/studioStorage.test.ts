import { describe, it, expect, beforeEach } from 'vitest';
import {
    saveStudioStoryContext,
    getStudioStoryContext,
    clearStudioStoryContext,
    STUDIO_STORAGE_KEYS,
} from '@/lib/studioStorage';

describe('Studio Storage Helper (Persistance du contexte de conte)', () => {
    let store: Record<string, string> = {};

    beforeEach(() => {
        store = {};
        const mockStorage = {
            getItem: (key: string) => store[key] ?? null,
            setItem: (key: string, value: string) => { store[key] = value.toString(); },
            removeItem: (key: string) => { delete store[key]; },
            clear: () => { store = {}; },
            length: Object.keys(store).length,
            key: (index: number) => Object.keys(store)[index] ?? null,
        };

        Object.defineProperty(window, 'localStorage', {
            value: mockStorage,
            writable: true,
            configurable: true,
        });
    });

    it('sauvegarde l\'ensemble des métadonnées du conte dans le localStorage', () => {
        saveStudioStoryContext({
            storyText: "Il était une fois dans un baobab enchanté...",
            childName: "Aminata",
            selectedCulture: "Afrique",
            selectedTheme: "Amitié & partage",
        });

        expect(window.localStorage.getItem(STUDIO_STORAGE_KEYS.STORY)).toBe("Il était une fois dans un baobab enchanté...");
        expect(window.localStorage.getItem(STUDIO_STORAGE_KEYS.CHILD_NAME)).toBe("Aminata");
        expect(window.localStorage.getItem(STUDIO_STORAGE_KEYS.CULTURE)).toBe("Afrique");
        expect(window.localStorage.getItem(STUDIO_STORAGE_KEYS.THEME)).toBe("Amitié & partage");
    });

    it('récupère correctement les données avec les fallbacks par défaut', () => {
        const emptyContext = getStudioStoryContext();
        expect(emptyContext.storyText).toBe("");
        expect(emptyContext.childName).toBe("Mon enfant");
        expect(emptyContext.selectedCulture).toBe("Afrique"); // Région par défaut pour naaya
        expect(emptyContext.selectedTheme).toBe("Amitié & partage");

        // Avec données renseignées
        window.localStorage.setItem(STUDIO_STORAGE_KEYS.STORY, "Histoire d'Asie");
        window.localStorage.setItem(STUDIO_STORAGE_KEYS.CHILD_NAME, "Kenji");
        window.localStorage.setItem(STUDIO_STORAGE_KEYS.CULTURE, "Asie");
        window.localStorage.setItem(STUDIO_STORAGE_KEYS.THEME, "Magie & découverte");

        const filledContext = getStudioStoryContext();
        expect(filledContext.storyText).toBe("Histoire d'Asie");
        expect(filledContext.childName).toBe("Kenji");
        expect(filledContext.selectedCulture).toBe("Asie");
        expect(filledContext.selectedTheme).toBe("Magie & découverte");
    });

    it('nettoie le contexte complet sans impacter les autres clés', () => {
        window.localStorage.setItem("other_key", "keep_me");
        saveStudioStoryContext({
            storyText: "Texte à effacer",
            childName: "Léo",
            selectedCulture: "Caraïbes",
        });

        clearStudioStoryContext();

        expect(window.localStorage.getItem(STUDIO_STORAGE_KEYS.STORY)).toBeNull();
        expect(window.localStorage.getItem(STUDIO_STORAGE_KEYS.CHILD_NAME)).toBeNull();
        expect(window.localStorage.getItem(STUDIO_STORAGE_KEYS.CULTURE)).toBeNull();
        expect(window.localStorage.getItem("other_key")).toBe("keep_me");
    });
});
