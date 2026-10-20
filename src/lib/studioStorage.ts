// =============================================
// Helper : Persistance du contexte du Studio naaya
// =============================================
// Permet de sauvegarder et récupérer l'histoire, le prénom
// de l'enfant, la région culturelle et le thème entre la page
// de création (/studio) et l'enregistrement (/studio/enregistrement).
// =============================================

export const STUDIO_STORAGE_KEYS = {
    STORY: "naaya_studio_story",
    CHILD_NAME: "naaya_child_name",
    CULTURE: "naaya_selected_culture",
    THEME: "naaya_selected_theme",
} as const;

export interface StudioStoryContext {
    storyText: string;
    childName: string;
    selectedCulture: string;
    selectedTheme: string;
}

/**
 * Sauvegarde le contexte complet de l'histoire dans le localStorage.
 */
export function saveStudioStoryContext(context: {
    storyText: string;
    childName?: string;
    selectedCulture?: string;
    selectedTheme?: string;
}): void {
    if (typeof window === "undefined" || !window.localStorage) return;

    if (context.storyText !== undefined) {
        window.localStorage.setItem(STUDIO_STORAGE_KEYS.STORY, context.storyText);
    }
    if (context.childName !== undefined) {
        window.localStorage.setItem(STUDIO_STORAGE_KEYS.CHILD_NAME, context.childName);
    }
    if (context.selectedCulture !== undefined) {
        window.localStorage.setItem(STUDIO_STORAGE_KEYS.CULTURE, context.selectedCulture);
    }
    if (context.selectedTheme !== undefined) {
        window.localStorage.setItem(STUDIO_STORAGE_KEYS.THEME, context.selectedTheme);
    }
}

/**
 * Récupère le contexte de l'histoire depuis le localStorage avec des valeurs par défaut douces.
 */
export function getStudioStoryContext(): StudioStoryContext {
    if (typeof window === "undefined" || !window.localStorage) {
        return {
            storyText: "",
            childName: "Mon enfant",
            selectedCulture: "Afrique",
            selectedTheme: "Amitié & partage",
        };
    }

    const storyText = window.localStorage.getItem(STUDIO_STORAGE_KEYS.STORY) || "";
    const childName = window.localStorage.getItem(STUDIO_STORAGE_KEYS.CHILD_NAME) || "Mon enfant";
    const selectedCulture = window.localStorage.getItem(STUDIO_STORAGE_KEYS.CULTURE) || "Afrique";
    const selectedTheme = window.localStorage.getItem(STUDIO_STORAGE_KEYS.THEME) || "Amitié & partage";

    return {
        storyText,
        childName,
        selectedCulture,
        selectedTheme,
    };
}

/**
 * Nettoie les clés de contexte du Studio dans le localStorage.
 */
export function clearStudioStoryContext(): void {
    if (typeof window === "undefined" || !window.localStorage) return;

    window.localStorage.removeItem(STUDIO_STORAGE_KEYS.STORY);
    window.localStorage.removeItem(STUDIO_STORAGE_KEYS.CHILD_NAME);
    window.localStorage.removeItem(STUDIO_STORAGE_KEYS.CULTURE);
    window.localStorage.removeItem(STUDIO_STORAGE_KEYS.THEME);
}
