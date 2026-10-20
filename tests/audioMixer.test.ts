import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
    calculateDuckingGains,
    encodeAudioBufferToWav,
    NaayaAudioMixer,
} from '@/lib/audioMixer';

describe('Audio Mixer & Ducking (Inspiré de Pipecat SoundfileMixer)', () => {
    describe('calculateDuckingGains', () => {
        it('maintient la voix à 100% et atténue la musique de fond lorsque la voix est active', () => {
            const gains = calculateDuckingGains({
                isVoicePlaying: true,
                musicBaseVolume: 0.18,
            });

            expect(gains.voiceGain).toBe(1.0);
            expect(gains.musicGain).toBeCloseTo(0.18, 2);
        });

        it('mute la musique si musicBaseVolume est à 0', () => {
            const gains = calculateDuckingGains({
                isVoicePlaying: true,
                musicBaseVolume: 0,
            });

            expect(gains.voiceGain).toBe(1.0);
            expect(gains.musicGain).toBe(0);
        });

        it('plafonne le volume de musique à un seuil sécurisé pour les enfants', () => {
            const gains = calculateDuckingGains({
                isVoicePlaying: true,
                musicBaseVolume: 0.95, // Trop fort
            });

            expect(gains.musicGain).toBeLessThanOrEqual(0.30); // Limite anti-saturation
        });
    });

    describe('encodeAudioBufferToWav', () => {
        it('génère un en-tête WAV valide 44-octets avec les données PCM', () => {
            const sampleRate = 44100;
            const channelData = new Float32Array([0.0, 0.5, -0.5, 0.0]);
            const wavBlob = encodeAudioBufferToWav([channelData], sampleRate);

            expect(wavBlob).toBeInstanceOf(Blob);
            expect(wavBlob.type).toBe('audio/wav');
            expect(wavBlob.size).toBe(44 + 4 * 2); // 44 bytes header + 4 samples * 2 bytes (16-bit PCM)
        });
    });

    describe('NaayaAudioMixer class', () => {
        it('s\'initialise correctement avec les paramètres par défaut', () => {
            const mixer = new NaayaAudioMixer({
                musicVolume: 0.18,
            });

            expect(mixer.getMusicVolume()).toBeCloseTo(0.18, 2);
            expect(mixer.isPlaying()).toBe(false);
        });

        it('permet de modifier le volume de la musique d\'ambiance à chaud', () => {
            const mixer = new NaayaAudioMixer();
            mixer.setMusicVolume(0.12);
            expect(mixer.getMusicVolume()).toBeCloseTo(0.12, 2);
        });
    });
});
