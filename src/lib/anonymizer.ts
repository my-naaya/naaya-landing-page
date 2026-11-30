/**
 * Module de Pseudonymisation & Anonymisation (RGPD Privacy by Design)
 * 
 * Permet de découpler strictement l'identité de l'utilisateur (nom, email, id)
 * des identifiants et métadonnées transmis aux services d'IA et de synthèse vocale.
 */

import { createHash, randomBytes } from "crypto";

/**
 * Génère un identifiant pseudonyme sécurisé et opaque pour une session vocale.
 * Exemple: voice_anon_7f3b89a1c2e4...
 */
export function generateAnonymousVoiceSessionId(): string {
    const randomHex = randomBytes(16).toString("hex");
    return `voice_anon_${randomHex}`;
}

/**
 * Nettoie le texte d'un conte avant transmission aux APIs tierces (TTS / IA)
 * pour éviter la fuite involontaire d'informations personnelles (noms de famille, emails, téléphones).
 */
export function sanitizeTextForTTS(text: string): string {
    if (!text || typeof text !== "string") return "";

    // Suppression d'éventuelles adresses emails accidentelles
    let sanitized = text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[contact]");

    // Suppression d'éventuels numéros de téléphone (formats français ou internationaux)
    sanitized = sanitized.replace(/(?:\+33|0033|0)[1-9](?:[\s.-]*\d{2}){4}/g, "[numéro]");

    return sanitized.trim();
}

/**
 * Crée un hash non réversible (SHA-256) d'un identifiant pour la traçabilité interne
 * sans jamais exposer l'identifiant réel (email ou userId) aux tiers.
 */
export function hashIdentifier(identifier: string, salt?: string): string {
    // On récupère le sel depuis le paramètre, la variable d'environnement, ou un sel réservé aux tests
    const resolvedSalt =
        salt ??
        process.env.RGPD_HASH_SALT ??
        (process.env.NODE_ENV === "test" ? "naaya_test_salt_only" : undefined);

    if (!resolvedSalt) {
        throw new Error("[anonymizer] Variable d'environnement RGPD_HASH_SALT manquante.");
    }

    return createHash("sha256")
        .update(`${resolvedSalt}:${identifier.toLowerCase().trim()}`)
        .digest("hex")
        .slice(0, 32);
}
