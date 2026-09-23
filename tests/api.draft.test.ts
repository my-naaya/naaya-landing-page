import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock Firestore
const mockDocSet = vi.fn().mockResolvedValue(undefined);
const mockDocGet = vi.fn();

vi.mock("@/lib/firebase-admin", () => ({
    getAdminFirestore: vi.fn(() => ({
        collection: vi.fn(() => ({
            doc: vi.fn((id: string) => ({
                set: mockDocSet,
                get: mockDocGet,
            })),
        })),
    })),
}));

import { POST as saveDraftPost } from "@/app/api/save-draft/route";
import { GET as getDraftGet } from "@/app/api/get-draft/route";

describe("Routes API /api/save-draft & /api/get-draft", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        delete process.env.BREVO_API_KEY;
    });

    describe("/api/save-draft", () => {
        it("1. Rejette la sauvegarde si l'email ou le texte est manquant", async () => {
            const req = new NextRequest("http://localhost:3000/api/save-draft", {
                method: "POST",
                body: JSON.stringify({ email: "parent@test.com" }), // storyText manquant
                headers: { "Content-Type": "application/json" },
            });

            const res = await saveDraftPost(req);
            const data = await res.json();

            expect(res.status).toBe(400);
            expect(data.success).toBe(false);
        });

        it("2. Rejette un format d'email invalide", async () => {
            const req = new NextRequest("http://localhost:3000/api/save-draft", {
                method: "POST",
                body: JSON.stringify({
                    email: "parent-sans-arobase",
                    storyText: "Il était une fois...",
                }),
                headers: { "Content-Type": "application/json" },
            });

            const res = await saveDraftPost(req);
            const data = await res.json();

            expect(res.status).toBe(400);
            expect(data.success).toBe(false);
        });

        it("3. Enregistre un brouillon valide et génère un draftId", async () => {
            const req = new NextRequest("http://localhost:3000/api/save-draft", {
                method: "POST",
                body: JSON.stringify({
                    email: "maman@naaya.com",
                    childName: "Maya",
                    culture: "Afrique",
                    theme: "Courage & Confiance",
                    ageGroup: "3-5 ans",
                    storyText: "Il était une fois une petite fille curieuse...",
                }),
                headers: { "Content-Type": "application/json" },
            });

            const res = await saveDraftPost(req);
            const data = await res.json();

            expect(res.status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.draftId).toBeDefined();
            expect(mockDocSet).toHaveBeenCalled();
        });
    });

    describe("/api/get-draft", () => {
        it("4. Rejette si draftId n'est pas fourni", async () => {
            const req = new NextRequest("http://localhost:3000/api/get-draft");
            const res = await getDraftGet(req);
            const data = await res.json();

            expect(res.status).toBe(400);
            expect(data.success).toBe(false);
        });

        it("5. Retourne 404 si le brouillon n'existe pas", async () => {
            mockDocGet.mockResolvedValueOnce({ exists: false });

            const req = new NextRequest("http://localhost:3000/api/get-draft?draftId=inconnu");
            const res = await getDraftGet(req);
            const data = await res.json();

            expect(res.status).toBe(404);
            expect(data.success).toBe(false);
        });

        it("6. Retourne le brouillon avec succès s'il existe", async () => {
            mockDocGet.mockResolvedValueOnce({
                exists: true,
                data: () => ({
                    childName: "Maya",
                    storyText: "Il était une fois...",
                    theme: "Courage & Confiance",
                    culture: "Afrique",
                }),
            });

            const req = new NextRequest("http://localhost:3000/api/get-draft?draftId=draft_123");
            const res = await getDraftGet(req);
            const data = await res.json();

            expect(res.status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.draft.childName).toBe("Maya");
        });
    });
});
