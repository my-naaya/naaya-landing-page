// =============================================
// Service Audio — Appel de la route API /api/generate-audio
// =============================================
// Ce service est utilisé par les composants React côté client.
// Il ne contient AUCUNE clé API (elles restent côté serveur).
// =============================================

/** Paramètres pour déclencher la génération audio + email */
export interface GenerateAudioParams {
    storyText: string;       // Le texte de l'histoire à synthétiser
    recipientEmail: string;  // Email de la personne qui recevra le lien audio
    recipientName: string;   // Prénom (pour personnaliser l'email)
    storyTitle?: string;     // Titre optionnel de l'histoire
    culture?: string;        // Région culturelle (ex: Afrique, Asie, etc.)
}

/** Résultat retourné par le pipeline */
export interface GenerateAudioResult {
    success: boolean;
    audioUrl: string;       // URL Firebase Storage de l'audio (valable 7 jours)
    fileName: string;       // Nom du fichier dans Storage
    emailSent: boolean;     // Confirmation d'envoi Brevo
    brevoMessageId?: string; // ID du message dans Brevo (pour traçabilité)
}

/**
 * Récupère un aperçu vocal express (voix Lily) pour le texte fourni.
 */
export async function fetchPreviewAudioBlob(storyText: string): Promise<Blob> {
    const response = await fetch("/api/preview-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: storyText }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur aperçu audio (${response.status})`);
    }

    return response.blob();
}

/**
 * Déclenche le pipeline complet :
 *   1. ElevenLabs TTS génère l'audio
 *   2. L'audio est sauvegardé sur Firebase Storage
 *   3. Brevo envoie un email avec le lien
 *
 * Lève une exception en cas d'erreur à n'importe quelle étape.
 */
export async function generateAudioAndSendEmail(
    params: GenerateAudioParams
): Promise<GenerateAudioResult> {
    const response = await fetch("/api/generate-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.error || "Erreur lors de la génération audio.");
    }

    return data as GenerateAudioResult;
}
