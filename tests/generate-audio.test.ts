import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/generate-audio/route';

// Mocks
vi.mock('@/lib/firebase-admin', () => ({
    getFirebaseAdminApp: vi.fn(() => ({})),
}));

const mockSave = vi.fn().mockResolvedValue(undefined);
const mockGetSignedUrl = vi.fn().mockResolvedValue(['https://storage.googleapis.com/naaya-audio.mp3']);

vi.mock('firebase-admin/storage', () => ({
    getStorage: vi.fn(() => ({
        bucket: vi.fn(() => ({
            file: vi.fn(() => ({
                save: mockSave,
                getSignedUrl: mockGetSignedUrl,
            })),
        })),
    })),
}));

describe('Route API POST /api/generate-audio', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        vi.clearAllMocks();
        process.env = {
            ...originalEnv,
            ELEVENLABS_API_KEY: 'test-eleven-key',
            ELEVENLABS_VOICE_ID: 'pFZP5JQG7iQjIQuC4Bku',
            BREVO_API_KEY: 'test-brevo-key',
            NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: 'test-bucket',
        };
    });

    it('retourne 400 si des paramètres obligatoires manquent', async () => {
        const req = new NextRequest('http://localhost:3000/api/generate-audio', {
            method: 'POST',
            body: JSON.stringify({ storyText: 'Histoire test' }), // manque email et name
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(400);
        expect(data.error).toContain('Paramètres manquants');
    });

    it('génère l\'audio et enrichit les métadonnées avec la région culturelle naaya', async () => {
        // Mock ElevenLabs fetch
        const mockElevenLabsArrayBuffer = new ArrayBuffer(100);
        global.fetch = vi.fn().mockImplementation((url: string) => {
            if (url.includes('elevenlabs.io')) {
                return Promise.resolve({
                    ok: true,
                    arrayBuffer: () => Promise.resolve(mockElevenLabsArrayBuffer),
                });
            }
            if (url.includes('brevo.com')) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({ messageId: 'msg-12345' }),
                });
            }
            return Promise.reject(new Error('Unknown url'));
        });

        const req = new NextRequest('http://localhost:3000/api/generate-audio', {
            method: 'POST',
            body: JSON.stringify({
                storyText: 'Dans la savane dorée, une petite tortue chante...',
                recipientEmail: 'parent@naaya.com',
                recipientName: 'Léo',
                storyTitle: 'La tortue de la savane',
                culture: 'Afrique',
            }),
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.audioUrl).toBe('https://storage.googleapis.com/naaya-audio.mp3');
        expect(data.emailSent).toBe(true);

        // Vérification des métadonnées de stockage pseudonymisées (Privacy by Design)
        expect(mockSave).toHaveBeenCalledWith(
            expect.any(Buffer),
            expect.objectContaining({
                metadata: expect.objectContaining({
                    metadata: expect.objectContaining({
                        culture: 'Afrique',
                        anonymousSessionId: expect.stringMatching(/^voice_anon_/),
                        recipientHash: expect.any(String),
                        voice: 'Lily',
                    }),
                }),
            })
        );
    });
});
