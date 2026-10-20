// =============================================
// Configuration des Thèmes Sonores Multiculturels naaya
// =============================================
// Inspiré du module SoundfileMixer de Pipecat :
// Associe chaque univers culturel à sa nappe sonore dédiée,
// avec un volume optimisé pour le ducking sous la voix de conteuse Lily.
// =============================================

export interface AudioTheme {
    id: string;
    cultureName: string;
    title: string;
    description: string;
    emoji: string;
    instruments: string[];
    audioPath: string;
    recommendedVolume: number; // Volume entre 0.10 et 0.25 pour laisser la voix à 100%
}

export const AUDIO_THEMES: Record<string, AudioTheme> = {
    afrique: {
        id: "afrique",
        cultureName: "Afrique",
        title: "Kora & Balafon doux",
        description: "Mélodie mandingue apaisante, propice aux veillées sous le baobab.",
        emoji: "🌍",
        instruments: ["Kora", "Balafon", "Percussions douces"],
        audioPath: "/audio/ambiances/afrique.m4a",
        recommendedVolume: 0.18,
    },
    asie: {
        id: "asie",
        cultureName: "Asie",
        title: "Flûte de bambou & Guzheng",
        description: "Notes aériennes et poétiques rappelant la brise dans les cerisiers.",
        emoji: "🏮",
        instruments: ["Guzheng", "Flûte Dizi", "Cloches de temple"],
        audioPath: "/audio/ambiances/asie.m4a",
        recommendedVolume: 0.16,
    },
    caraibes: {
        id: "caraibes",
        cultureName: "Caraïbes",
        title: "Guitare acoustique & Clapotis marin",
        description: "Rythme chaloupé tout en douceur évoquant la mer turquoise et les îles.",
        emoji: "🌺",
        instruments: ["Guitare classique", "Steelpan feutré", "Vagues douces"],
        audioPath: "/audio/ambiances/caraibes.m4a",
        recommendedVolume: 0.18,
    },
    maghreb: {
        id: "maghreb",
        cultureName: "Maghreb",
        title: "Oud mélodieux & Brise du désert",
        description: "Arpèges chaleureux invitant au voyage entre oasis et ciel étoilé.",
        emoji: "🏜️",
        instruments: ["Oud", "Ney", "Vent doux"],
        audioPath: "/audio/ambiances/maghreb.m4a",
        recommendedVolume: 0.17,
    },
    europe: {
        id: "europe",
        cultureName: "Europe",
        title: "Harpe celtique & Sous-bois",
        description: "Ambiance féerique et mystérieuse au cœur des forêts enchantées.",
        emoji: "🏰",
        instruments: ["Harpe", "Flûte traversière", "Vent feuillu"],
        audioPath: "/audio/ambiances/europe.m4a",
        recommendedVolume: 0.17,
    },
    ameriques: {
        id: "ameriques",
        cultureName: "Amériques",
        title: "Flûte des Andes & Écho des forêts",
        description: "Harmonies contemplatives inspirées des grands espaces et cordillères.",
        emoji: "🌴",
        instruments: ["Quena", "Guitare sèche", "Chant des oiseaux"],
        audioPath: "/audio/ambiances/ameriques.m4a",
        recommendedVolume: 0.16,
    },
    oceanie: {
        id: "oceanie",
        cultureName: "Océanie",
        title: "Ukulélé doux & Ressac du lagon",
        description: "Vibrations pacifiques au bord du lagon et des récifs coralliens.",
        emoji: "🌊",
        instruments: ["Ukulélé", "Flûte nasale", "Clapotis du lagon"],
        audioPath: "/audio/ambiances/oceanie.m4a",
        recommendedVolume: 0.17,
    },
};

export const DEFAULT_AUDIO_THEME: AudioTheme = AUDIO_THEMES.afrique;

/**
 * Normalise une chaîne de caractères (retire accents et espaces).
 */
function normalizeKey(str: string): string {
    return str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

/**
 * Retrouve le thème sonore associé à une région culturelle.
 * Retourne le thème par défaut si introuvable.
 */
export function getAudioThemeByCulture(cultureName?: string | null): AudioTheme {
    if (!cultureName || !cultureName.trim()) {
        return DEFAULT_AUDIO_THEME;
    }

    const normalized = normalizeKey(cultureName);

    // Correspondance directe
    if (AUDIO_THEMES[normalized]) {
        return AUDIO_THEMES[normalized];
    }

    // Recherche par inclusion ou mot-clé
    for (const key of Object.keys(AUDIO_THEMES)) {
        if (normalized.includes(key) || key.includes(normalized)) {
            return AUDIO_THEMES[key];
        }
    }

    return DEFAULT_AUDIO_THEME;
}

/**
 * Retourne la liste complète de tous les thèmes audio disponibles.
 */
export function getAllAudioThemes(): AudioTheme[] {
    return Object.values(AUDIO_THEMES);
}
