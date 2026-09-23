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

// Mock firebase-admin getAuthenticatedUser
vi.mock("../src/lib/firebase-admin", async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getAuthenticatedUser: vi.fn(),
    };
});

describe("Route API /api/generate-story", () => {
    const originalEnv = process.env;

    beforeEach(() => {
        vi.clearAllMocks();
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

    test("4. Visiteur non connecté : limite stricte à 1 paragraphe (maxOutputTokens: 180)", async () => {
        // Simule visiteur non connecté (getAuthenticatedUser retourne null)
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

        // Vérifier que streamText a été appelé avec le quota restreint de 180 tokens
        expect(streamText).toHaveBeenCalledWith(
            expect.objectContaining({
                maxOutputTokens: 180,
                system: expect.stringContaining("UN SEUL PARAGRAPHE")
            })
        );
    });

    test("5. Utilisateur connecté : débloque l'histoire complète (maxOutputTokens: 800)", async () => {
        // Simule utilisateur connecté avec token valide
        vi.spyOn(firebaseAdmin, "getAuthenticatedUser").mockResolvedValue({
            uid: "user-123",
            email: "parent@exemple.com",
            anonymous: false
        } as any);
        const { streamText } = await import("ai");

        const req = new NextRequest("http://localhost:3000/api/generate-story", {
            method: "POST",
            body: JSON.stringify({
                messages: [
                    {
                        id: "msg-2",
                        role: "user",
                        parts: [{ type: "text", text: "Histoire complète pour Léo" }]
                    }
                ]
            }),
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer valid-firebase-token"
            }
        });

        const res = await generateStoryPost(req);
        expect(res.status).toBe(200);

        // Vérifier que streamText a été appelé avec le quota complet de 800 tokens et le prompt complet
        expect(streamText).toHaveBeenCalledWith(
            expect.objectContaining({
                maxOutputTokens: 800,
                system: expect.stringContaining("3 à 5 paragraphes")
            })
        );
    });
});
