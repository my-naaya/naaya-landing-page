/**
 * Service centralisé pour le tracking Analytics (Google Tag Manager / GA4)
 * 
 * Les événements sont déposés directement dans window.dataLayer de manière sécurisée
 * et respectent le consentement RGPD configuré via Axeptio.
 */

declare global {
  interface Window {
    dataLayer?: Array<Record<string, any>>;
  }
}

/**
 * Envoie un événement personnalisé dans le dataLayer GTM/GA4.
 */
export function trackEvent(eventName: string, params: Record<string, any> = {}) {
  if (typeof window === 'undefined') return;

  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: eventName,
      ...params,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    // Évite tout blocage de l'expérience utilisateur en cas d'erreur de tracking
    console.warn(`[Analytics] Erreur lors de l'envoi de l'événement ${eventName}:`, error);
  }
}

// ── Événements spécifiques au Studio Naaya (Tunnel CRO) ──

/**
 * Déclenché à l'ouverture de la page du Studio
 */
export function trackStudioOpened(params: { authenticated: boolean }) {
  trackEvent('studio_opened', {
    category: 'studio',
    is_authenticated: params.authenticated,
  });
}

/**
 * Déclenché lors du clic sur le bouton de génération de l'histoire
 */
export function trackStoryGenerationStarted(params: {
  ageGroup: string;
  culture: string;
  theme: string;
}) {
  trackEvent('story_generation_started', {
    category: 'studio',
    child_age_group: params.ageGroup,
    story_culture: params.culture,
    story_theme: params.theme,
  });
}

/**
 * Déclenché lorsque l'histoire a été générée avec succès
 */
export function trackStoryGenerated(params: {
  ageGroup: string;
  culture: string;
  theme: string;
  length: number;
  authenticated: boolean;
}) {
  trackEvent('story_generated', {
    category: 'studio',
    child_age_group: params.ageGroup,
    story_culture: params.culture,
    story_theme: params.theme,
    story_char_length: params.length,
    is_authenticated: params.authenticated,
  });
}

/**
 * Déclenché lors de l'écoute de l'extrait audio 10s du conteur
 */
export function trackStoryAudioPreview() {
  trackEvent('story_audio_preview_played', {
    category: 'studio',
    preview_duration_sec: 10,
  });
}

/**
 * Déclenché lors de la sauvegarde d'un brouillon d'histoire par email
 */
export function trackStoryDraftSaved(params: {
  culture: string;
  theme: string;
}) {
  trackEvent('story_draft_saved', {
    category: 'studio',
    story_culture: params.culture,
    story_theme: params.theme,
  });
}

/**
 * Déclenché lorsque la boîte avec son histoire personnalisée est ajoutée au panier
 */
export function trackStoryBoxAddedToCart(params: {
  childName: string;
  culture: string;
  theme: string;
  price: number;
}) {
  trackEvent('story_customized_box_added_to_cart', {
    category: 'ecommerce',
    item_name: `La boîte à histoires Naaya (Personnalisée pour ${params.childName})`,
    price: params.price,
    currency: 'EUR',
    story_culture: params.culture,
    story_theme: params.theme,
  });
}

/**
 * Déclenché lors d'un clic sur un bouton menant vers le Studio (depuis la Home ou la Fiche produit)
 */
export function trackStudioCtaClicked(source: 'home_page' | 'product_page' | 'nav' | 'footer') {
  trackEvent('studio_cta_clicked', {
    category: 'studio',
    cta_source: source,
  });
}
