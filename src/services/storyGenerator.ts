// =============================================
// Service Story Generator — Centralisation des appels API
// =============================================
// Ce fichier est le seul endroit où l'on appelle
// la Cloud Function Firebase "generateStoryPreview".
// Aucun composant React ne doit faire de fetch() direct.
// =============================================

import type { CultureOption, ThemeOption } from "@/types";

/** Paramètres de génération d'histoire */
interface GenerateStoryParams {
    theme: string;
    culture: string;
}

export interface SaveStoryRequestParams {
    firstName: string;
    email: string;
    theme: string;
    culture: string;
    source: string;
}

/** Résultat retourné par la Cloud Function */
interface GenerateStoryResult {
    text: string;
}

/**
 * Enregistre la demande d'histoire dans Firestore.
 */
export async function saveStoryRequest(params: SaveStoryRequestParams): Promise<void> {
    const { db } = await import('@/lib/firebase');
    const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
    
    await addDoc(collection(db, 'Home_stories'), {
        ...params,
        createdAt: serverTimestamp(),
    });
}

/**
 * Génère un aperçu d'histoire enfant via Gemini AI (Cloud Function Firebase).
 * Retourne le texte généré ou lève une exception en cas d'erreur.
 */
export async function generateStoryPreview(
    params: GenerateStoryParams
): Promise<GenerateStoryResult> {
    const baseUrl = process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL;

    if (!baseUrl) {
        throw new Error(
            "Variable d'environnement NEXT_PUBLIC_FUNCTIONS_BASE_URL manquante."
        );
    }

    const response = await fetch(`${baseUrl}/generateStoryPreview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });

    if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success || !data.text) {
        throw new Error(data.error || "Erreur lors de la génération.");
    }

    return { text: data.text };
}
