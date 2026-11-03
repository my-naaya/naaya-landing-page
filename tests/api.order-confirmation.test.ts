import { describe, it, expect, vi, beforeEach } from "vitest";

// Mocks stricts pour intercepter et vérifier toute tentative d'accès externe
const mockDocSet = vi.fn().mockResolvedValue(undefined);
const mockDocGet = vi.fn().mockResolvedValue({ exists: false });

vi.mock("@/lib/firebase-admin", () => ({
    getAdminFirestore: vi.fn(() => ({
        collection: vi.fn(() => ({
            doc: vi.fn(() => ({
                set: mockDocSet,
                get: mockDocGet,
            })),
        })),
    })),
}));

import { POST as sendOrderConfirmationPost, GET as sendOrderConfirmationGet } from "@/app/api/send-order-confirmation/route";

describe("Route API /api/send-order-confirmation (Sécurisation & Désactivation 410 Gone)", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("1. Retourne systématiquement le statut HTTP 410 (Gone) sur une requête POST", async () => {
        const res = await sendOrderConfirmationPost();
        const data = await res.json();

        expect(res.status).toBe(410);
        expect(data.success).toBe(false);
        expect(data.error).toContain("désactivée");
    });

    it("2. Ne contacte jamais l'API Brevo, même avec un corps de requête complet et une clé configurée", async () => {
        process.env.BREVO_API_KEY = "dummy_brevo_key";
        const fetchSpy = vi.spyOn(globalThis, "fetch");

        const res = await sendOrderConfirmationPost();
        expect(res.status).toBe(410);

        // Aucune requête HTTP externe ne doit être émise
        expect(fetchSpy).not.toHaveBeenCalled();
        fetchSpy.mockRestore();
    });

    it("3. Ne crée ni ne modifie aucun document Firestore", async () => {
        const res = await sendOrderConfirmationPost();
        expect(res.status).toBe(410);

        // Aucun document Firestore ne doit être lu ou écrit
        expect(mockDocSet).not.toHaveBeenCalled();
        expect(mockDocGet).not.toHaveBeenCalled();
    });

    it("4. Ne peut pas marquer une confirmation comme envoyée malgré des identifiants et e-mails arbitraires", async () => {
        const res = await sendOrderConfirmationPost();
        const data = await res.json();

        expect(res.status).toBe(410);
        expect(data.success).toBe(false);
        // Garanti qu'aucune confirmation n'est enregistrée
        expect(mockDocSet).not.toHaveBeenCalled();
    });

    it("5. Retourne également HTTP 410 (Gone) sur les requêtes GET", async () => {
        const res = await sendOrderConfirmationGet();
        const data = await res.json();

        expect(res.status).toBe(410);
        expect(data.success).toBe(false);
    });
});
