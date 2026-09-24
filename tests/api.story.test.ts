import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import { POST as generateStoryPost } from "../src/app/api/generate-story/route";
import { NextRequest } from "next/server";
import * as firebaseAdmin from "../src/lib/firebase-admin";

// Mock des fonctions de l'AI SDK pour les tests sans appel réseau
vi.mock("ai", async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        streamText: vi.fn((params: any) => ({
            params,
            toUIMessageStreamResponse: vi.fn(() => new Response("event: text\ndata: Il était une fois...", {
                status: 200,
                headers: { "Content-Type": "text/event-stream" }
            }))
        }))
    };
});

vi.mock("@ai-sdk/google", () => ({
    createGoogleGenerativeAI: vi.fn(() => vi.fn((modelName: string) => ({ modelId: modelName })))
}));

// Mock Firestore pour les abonnements
const mockSubGet = vi.fn().mockResolvedValue({ empty: true });

vi.mock("../src/lib/firebase-admin", async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getAuthenticatedUser: vi.fn(),
        getAdminFirestore: vi.fn(() => ({
            collection: vi.fn(() => ({
                where: vi.fn().mockReturnThis(),
                limit: vi.fn().mockReturnThis(),
                get: mockSubGet,
            })),
        })),
    };
});

describe("Route API /api/generate-story", () => {
    const originalEnv = process.env;

    beforeEach(() => {
        vi.clearAllMocks();
        mockSubGet.mockResolvedValue({ empty: true });
        process.env = { ...originalEnv, GEMINI_API_KEY: "fake-test-key" };
    });

    afterEach(() => {
        process.env = originalEnv;
    });

    test("1. Retourne 500 si la clé GEMINI_API_KEY est manquante", async () => {
        delete process.env.GEMINI_API_KEY;

        const req = new NextRequest("http://localhost:3000/api/generate-story", {
            method: "POST",
            body: JSON.stringify({
                messages: [{ role: "user", parts: [{ type: "text", text: "Raconte une histoire" }] }]
            }),
            headers: { "Content-Type": "application/json" }
        });

        const res = await generateStoryPost(req);
        expect(res.status).toBe(500);

        const data = await res.json();
        expect(data.error).toContain("clé d'IA manquante");
    });

    test("2. Retourne 400 si aucun message ou prompt n'est fourni", async () => {
        const req = new NextRequest("http://localhost:3000/api/generate-story", {
            method: "POST",
            body: JSON.stringify({}),
            headers: { "Content-Type": "application/json" }
        });

        const res = await generateStoryPost(req);
        expect(res.status).toBe(400);

        const data = await res.json();
        expect(data.error).toContain("Aucun message");
    });

    test("3. Retourne 400 si le message dépasse la limite de sécurité (2000 caractères)", async () => {
        const longText = "a".repeat(2001);
        const req = new NextRequest("http://localhost:3000/api/generate-story", {
            method: "POST",
            body: JSON.stringify({
                messages: [{ role: "user", parts: [{ type: "text", text: longText }] }]
            }),
            headers: { "Content-Type": "application/json" }
        });

        const res = await generateStoryPost(req);
        expect(res.status).toBe(400);

        const data = await res.json();
        expect(data.error).toContain("trop long");
    });

    test("4. Visiteur non connecté : limite stricte à 1 paragraphe (maxOutputTokens: 600)", async () => {
        vi.spyOn(firebaseAdmin, "getAuthenticatedUser").mockResolvedValue(null);
        const { streamText } = await import("ai");

        const req = new NextRequest("http://localhost:3000/api/generate-story", {
            method: "POST",
            body: JSON.stringify({
                messages: [
                    {
                        id: "msg-1",
                        role: "user",
                        parts: [{ type: "text", text: "Histoire pour Maya en Asie sur les pandas" }]
                    }
                ]
            }),
            headers: { "Content-Type": "application/json" }
        });

        const res = await generateStoryPost(req);
        expect(res.status).toBe(200);

        expect(streamText).toHaveBeenCalledWith(
            expect.objectContaining({
                maxOutputTokens: 600,
                system: expect.stringContaining("UN SEUL PARAGRAPHE")
            })
        );
    });

    test("5. Utilisateur connecté mais sans abonnement actif (compte gratuit) : reste limité à 1 paragraphe (maxOutputTokens: 600)", async () => {
        vi.spyOn(firebaseAdmin, "getAuthenticatedUser").mockResolvedValue({
            uid: "user-gratuit-123",
            email: "gratuit@exemple.com",
            anonymous: false
        } as any);
        mockSubGet.mockResolvedValueOnce({ empty: true }); // Aucun abonnement
        const { streamText } = await import("ai");

        const req = new NextRequest("http://localhost:3000/api/generate-story", {
            method: "POST",
            body: JSON.stringify({
                messages: [
                    {
                        id: "msg-gratuit",
                        role: "user",
                        parts: [{ type: "text", text: "Histoire pour un compte gratuit" }]
                    }
                ]
            }),
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer gratuit-token"
            }
        });

        const res = await generateStoryPost(req);
        expect(res.status).toBe(200);

        // Doit rester sur le quota découverte d'un seul paragraphe
        expect(streamText).toHaveBeenCalledWith(
            expect.objectContaining({
                maxOutputTokens: 600,
                system: expect.stringContaining("UN SEUL PARAGRAPHE")
            })
        );
    });

    test("6. Utilisateur connecté avec abonnement actif (abonné) : débloque le conte complet (maxOutputTokens: 1800)", async () => {
        vi.spyOn(firebaseAdmin, "getAuthenticatedUser").mockResolvedValue({
            uid: "user-abonne-456",
            email: "abonne@exemple.com",
            anonymous: false
        } as any);
        mockSubGet.mockResolvedValueOnce({ empty: false }); // Abonnement actif trouvé !
        const { streamText } = await import("ai");

        const req = new NextRequest("http://localhost:3000/api/generate-story", {
            method: "POST",
            body: JSON.stringify({
                messages: [
                    {
                        id: "msg-abonne",
                        role: "user",
                        parts: [{ type: "text", text: "Histoire complète pour enfant abonné" }]
                    }
                ]
            }),
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer abonne-token"
            }
        });

        const res = await generateStoryPost(req);
        expect(res.status).toBe(200);

        // Débloque l'histoire complète en 3 actes
        expect(streamText).toHaveBeenCalledWith(
            expect.objectContaining({
                maxOutputTokens: 1800,
                system: expect.stringContaining("3 à 5 paragraphes")
            })
        );
    });
});
