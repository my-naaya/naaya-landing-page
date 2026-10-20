import { describe, it, expect } from 'vitest';
import {
    getAudioThemeByCulture,
    getAllAudioThemes,
    DEFAULT_AUDIO_THEME,
    AUDIO_THEMES,
} from '@/config/audioThemes';

describe('Audio Themes Configuration (Habillage Sonore naaya)', () => {
    it('renvoie l\'ensemble des thèmes culturels configurés', () => {
        const themes = getAllAudioThemes();
        expect(themes.length).toBeGreaterThanOrEqual(5);

        const ids = themes.map(t => t.id);
        expect(ids).toContain('afrique');
        expect(ids).toContain('asie');
        expect(ids).toContain('caraibes');
        expect(ids).toContain('maghreb');
        expect(ids).toContain('europe');
    });

    it('trouve le thème exact pour une culture donnée sans tenir compte de la casse', () => {
        const afriqueTheme = getAudioThemeByCulture('Afrique');
        expect(afriqueTheme.id).toBe('afrique');
        expect(afriqueTheme.cultureName).toBe('Afrique');
        expect(afriqueTheme.audioPath).toBe('/audio/ambiances/afrique.m4a');
        expect(afriqueTheme.recommendedVolume).toBeGreaterThan(0);
        expect(afriqueTheme.recommendedVolume).toBeLessThanOrEqual(0.3); // Doit rester discret pour ducking

        const asieTheme = getAudioThemeByCulture('asie');
        expect(asieTheme.id).toBe('asie');
        expect(asieTheme.audioPath).toBe('/audio/ambiances/asie.m4a');
    });

    it('utilise le thème par défaut si la culture demandée est inconnue ou vide', () => {
        const unknownTheme = getAudioThemeByCulture('Atlantide');
        expect(unknownTheme).toEqual(DEFAULT_AUDIO_THEME);

        const emptyTheme = getAudioThemeByCulture('');
        expect(emptyTheme).toEqual(DEFAULT_AUDIO_THEME);
    });

    it('chaque thème a un volume recommandé compris entre 10% et 25%', () => {
        Object.values(AUDIO_THEMES).forEach((theme) => {
            expect(theme.recommendedVolume).toBeGreaterThanOrEqual(0.10);
            expect(theme.recommendedVolume).toBeLessThanOrEqual(0.25);
            expect(theme.audioPath).toMatch(/^\/audio\/ambiances\/[a-z0-9_-]+\.(mp3|wav|m4a)$/);
        });
    });
});
