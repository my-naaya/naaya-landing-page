import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock Firestore
const mockDocSet = vi.fn().mockResolvedValue(undefined);
const mockDocGet = vi.fn().mockResolvedValue({ exists: false });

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

import { POST as sendOrderConfirmationPost } from "@/app/api/send-order-confirmation/route";

describe("Route API /api/send-order-confirmation", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockDocGet.mockResolvedValue({ exists: false });
        delete process.env.BREVO_API_KEY;
    });

    it("1. Rejette la confirmation si sessionId ou customerEmail est manquant", async () => {
        const req = new NextRequest("http://localhost:3000/api/send-order-confirmation", {
            method: "POST",
            body: JSON.stringify({ sessionId: "cs_test_123" }), // customerEmail manquant
            headers: { "Content-Type": "application/json" },
        });

        const res = await sendOrderConfirmationPost(req);
        const data = await res.json();

        expect(res.status).toBe(400);
        expect(data.success).toBe(false);
    });

    it("2. Rejette si l'adresse email est invalide", async () => {
        const req = new NextRequest("http://localhost:3000/api/send-order-confirmation", {
            method: "POST",
            body: JSON.stringify({
                sessionId: "cs_test_123",
                customerEmail: "email-invalide-sans-arobase",
            }),
            headers: { "Content-Type": "application/json" },
        });

        const res = await sendOrderConfirmationPost(req);
        const data = await res.json();

        expect(res.status).toBe(400);
        expect(data.success).toBe(false);
    });

    it("3. Retourne alreadySent si la confirmation a déjà été envoyée pour ce sessionId (idempotence)", async () => {
        mockDocGet.mockResolvedValueOnce({ exists: true });

        const req = new NextRequest("http://localhost:3000/api/send-order-confirmation", {
            method: "POST",
            body: JSON.stringify({
                sessionId: "cs_test_deja_traite",
                customerEmail: "client@test.com",
            }),
            headers: { "Content-Type": "application/json" },
        });

        const res = await sendOrderConfirmationPost(req);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.alreadySent).toBe(true);
    });

    it("4. Traite avec succès une commande standard (sans personnalisation)", async () => {
        const req = new NextRequest("http://localhost:3000/api/send-order-confirmation", {
            method: "POST",
            body: JSON.stringify({
                sessionId: "cs_test_standard",
                customerEmail: "parent@test.com",
                customerName: "Camille Dupont",
                amountTotal: 6999,
                items: [
                    {
                        name: "Conteuse Naaya Éco-bois",
                        price: 69.99,
                        quantity: 1,
                    },
                ],
            }),
            headers: { "Content-Type": "application/json" },
        });

        const res = await sendOrderConfirmationPost(req);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.sessionId).toBe("cs_test_standard");
        expect(mockDocSet).toHaveBeenCalled();
    });

    it("5. Traite une commande avec conte personnalisé et appelle l'API Brevo", async () => {
        process.env.BREVO_API_KEY = "test_brevo_key";

        // Spy global fetch pour intercepter l'appel Brevo
        const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
            ok: true,
            json: async () => ({ messageId: "msg_123" }),
        } as Response);

        const req = new NextRequest("http://localhost:3000/api/send-order-confirmation", {
            method: "POST",
            body: JSON.stringify({
                sessionId: "cs_test_custom_story",
                customerEmail: "maman@naaya.com",
                customerName: "Sophie Martin",
                amountTotal: 6999,
                items: [
                    {
                        name: "Conteuse Naaya",
                        price: 69.99,
                        quantity: 1,
                        customization: {
                            childName: "Maya",
                            storyTitle: "Le Baobab enchanté",
                            storyText: "Il était une fois une petite fille curieuse...",
                            culture: "Afrique",
                            theme: "Courage & Amitié",
                        },
                    },
                ],
            }),
            headers: { "Content-Type": "application/json" },
        });

        const res = await sendOrderConfirmationPost(req);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
        expect(fetchSpy).toHaveBeenCalled();

        // Vérification de la charge utile envoyée à Brevo
        const calledArgs = fetchSpy.mock.calls[0];
        expect(calledArgs[0]).toBe("https://api.brevo.com/v3/smtp/email");
        const sentPayload = JSON.parse(calledArgs[1]?.body as string);
        expect(sentPayload.subject).toContain("l'aventure de Maya commence");
        expect(sentPayload.htmlContent).toContain("Le Baobab enchanté");
        expect(sentPayload.htmlContent).toContain("Maya");

        fetchSpy.mockRestore();
    });
});
