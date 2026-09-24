import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  trackEvent,
  trackStudioOpened,
  trackStoryGenerationStarted,
  trackStoryGenerated,
  trackStoryAudioPreview,
  trackStoryDraftSaved,
  trackStoryBoxAddedToCart,
  trackStudioCtaClicked,
} from '@/lib/analytics';

describe('Analytics Helper (GTM / GA4 dataLayer)', () => {
  beforeEach(() => {
    // Réinitialisation du mock dataLayer
    (window as any).dataLayer = [];
  });

  it('pousse un événement basique dans dataLayer avec son timestamp', () => {
    trackEvent('custom_test_event', { foo: 'bar' });
    const dataLayer = (window as any).dataLayer;
    expect(dataLayer).toHaveLength(1);
    expect(dataLayer[0]).toMatchObject({
      event: 'custom_test_event',
      foo: 'bar',
    });
    expect(dataLayer[0].timestamp).toBeDefined();
  });

  it('enregistre l\'événement studio_opened', () => {
    trackStudioOpened({ authenticated: true });
    const dataLayer = (window as any).dataLayer;
    expect(dataLayer).toHaveLength(1);
    expect(dataLayer[0]).toMatchObject({
      event: 'studio_opened',
      category: 'studio',
      is_authenticated: true,
    });
  });

  it('enregistre le début de génération d\'histoire', () => {
    trackStoryGenerationStarted({
      ageGroup: '3-5 ans',
      culture: 'Afrique',
      theme: 'Amitié & partage',
    });
    const dataLayer = (window as any).dataLayer;
    expect(dataLayer).toHaveLength(1);
    expect(dataLayer[0]).toMatchObject({
      event: 'story_generation_started',
      category: 'studio',
      child_age_group: '3-5 ans',
      story_culture: 'Afrique',
      story_theme: 'Amitié & partage',
    });
  });

  it('enregistre la complétion de génération d\'histoire', () => {
    trackStoryGenerated({
      ageGroup: '6-8 ans',
      culture: 'Caraïbes',
      theme: 'Magie & découverte',
      length: 450,
      authenticated: false,
    });
    const dataLayer = (window as any).dataLayer;
    expect(dataLayer).toHaveLength(1);
    expect(dataLayer[0]).toMatchObject({
      event: 'story_generated',
      category: 'studio',
      child_age_group: '6-8 ans',
      story_culture: 'Caraïbes',
      story_theme: 'Magie & découverte',
      story_char_length: 450,
      is_authenticated: false,
    });
  });

  it('enregistre l\'écoute de l\'extrait audio 10s', () => {
    trackStoryAudioPreview();
    const dataLayer = (window as any).dataLayer;
    expect(dataLayer).toHaveLength(1);
    expect(dataLayer[0]).toMatchObject({
      event: 'story_audio_preview_played',
      category: 'studio',
      preview_duration_sec: 10,
    });
  });

  it('enregistre la sauvegarde de brouillon', () => {
    trackStoryDraftSaved({
      culture: 'Asie',
      theme: 'Courage & confiance',
    });
    const dataLayer = (window as any).dataLayer;
    expect(dataLayer).toHaveLength(1);
    expect(dataLayer[0]).toMatchObject({
      event: 'story_draft_saved',
      category: 'studio',
      story_culture: 'Asie',
      story_theme: 'Courage & confiance',
    });
  });

  it('enregistre l\'ajout de la boîte personnalisée au panier', () => {
    trackStoryBoxAddedToCart({
      childName: 'Amina',
      culture: 'Afrique',
      theme: 'Amitié & partage',
      price: 69.99,
    });
    const dataLayer = (window as any).dataLayer;
    expect(dataLayer).toHaveLength(1);
    expect(dataLayer[0]).toMatchObject({
      event: 'story_customized_box_added_to_cart',
      category: 'ecommerce',
      item_name: 'La boîte à histoires Naaya (Personnalisée pour Amina)',
      price: 69.99,
      currency: 'EUR',
      story_culture: 'Afrique',
      story_theme: 'Amitié & partage',
    });
  });

  it('enregistre le clic sur un CTA vers le studio', () => {
    trackStudioCtaClicked('home_page');
    const dataLayer = (window as any).dataLayer;
    expect(dataLayer).toHaveLength(1);
    expect(dataLayer[0]).toMatchObject({
      event: 'studio_cta_clicked',
      category: 'studio',
      cta_source: 'home_page',
    });
  });
});
