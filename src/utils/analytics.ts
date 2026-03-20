// =============================================
// Utilitaire Analytics — trackEvent GTM/GA4
// =============================================
// Envoie des événements personnalisés vers Google Tag Manager (GTM).
// GTM les transmet ensuite à Google Analytics 4 (GA4).
//
// Événements clés utilisés dans le projet :
//   - generate_story_click  → clic sur "Générer une histoire"
//   - newsletter_signup     → inscription newsletter réussie
//   - begin_checkout        → clic sur le bouton "Payer"
//   - purchase_complete     → page /success chargée après paiement
// =============================================

/**
 * Envoie un événement personnalisé à Google Tag Manager.
 *
 * @param eventName - Nom de l'événement (ex: "newsletter_signup")
 * @param params    - Données optionnelles à inclure (ex: { currency: "EUR" })
 *
 * @example
 * trackEvent("newsletter_signup", { method: "footer_form" });
 */
export function trackEvent(
    eventName: string,
    params?: Record<string, unknown>
): void {
    // Vérifie que l'on est bien côté navigateur (pas côté serveur Next.js)
    if (typeof window === "undefined") return;

    // dataLayer est l'objet utilisé par Google Tag Manager pour recevoir les événements
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;

    if (Array.isArray(w.dataLayer)) {
        w.dataLayer.push({ event: eventName, ...params });
    }
    // Si GTM n'est pas encore chargé (ex: refus cookies), on ne fait rien silencieusement
}
