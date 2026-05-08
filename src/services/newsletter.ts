// =============================================
// Service Newsletter — Centralisation des appels API
// =============================================
// Ce fichier est le seul endroit où l'on appelle
// la Cloud Function Firebase "subscribeNewsletter".
// Aucun composant React ne doit faire de fetch() direct.
// =============================================

/** Paramètres d'inscription à la newsletter */
interface SubscribeParams {
    email: string;
    firstName: string;
    recaptchaToken: string;
    consent?: boolean;
}

/**
 * Inscrit un utilisateur à la newsletter via la Cloud Function Firebase.
 * Lève une exception en cas d'erreur (reCAPTCHA, email invalide, etc.).
 */
export async function subscribeToNewsletter(
    params: SubscribeParams
): Promise<void> {
    const baseUrl = process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL;

    if (!baseUrl) {
        throw new Error(
            "Variable d'environnement NEXT_PUBLIC_FUNCTIONS_BASE_URL manquante."
        );
    }

    const response = await fetch(`${baseUrl}/subscribeNewsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: params.email,
            firstName: params.firstName,
            recaptchaToken: params.recaptchaToken,
            consent: params.consent ?? true,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || data.message || "Erreur lors de l'inscription.");
    }
}
