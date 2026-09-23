import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock des dépendances Firebase Admin et Brevo
vi.mock("@/lib/firebase-admin", () => ({
    getAdminFirestore: vi.fn(() => ({
        collection: vi.fn(() => ({
            add: vi.fn().mockResolvedValue({ id: "mock_lead_123" }),
        })),
    })),
}));

// Import dynamique de la route à tester
import { POST } from "@/app/api/b2b-lead/route";

describe("Route API /api/b2b-lead", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        delete process.env.BREVO_API_KEY;
    });

    it("1. Retourne 400 si des champs obligatoires sont manquants", async () => {
        const req = new NextRequest("http://localhost:3000/api/b2b-lead", {
            method: "POST",
            body: JSON.stringify({
                structureName: "Crèche Les Petits Papillons",
                // email manquant
            }),
            headers: { "Content-Type": "application/json" },
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(400);
        expect(data.success).toBe(false);
        expect(data.error).toContain("obligatoires");
    });

    it("2. Retourne 400 si l'adresse email est invalide", async () => {
        const req = new NextRequest("http://localhost:3000/api/b2b-lead", {
            method: "POST",
            body: JSON.stringify({
                structureType: "creche",
                structureName: "Crèche Les Petits Papillons",
                contactName: "Valérie Martin",
                email: "email-invalide-sans-arobase",
                phone: "0612345678",
                quantityRange: "4-10",
            }),
            headers: { "Content-Type": "application/json" },
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(400);
        expect(data.success).toBe(false);
        expect(data.error).toContain("email");
    });

    it("3. Détecte le honeypot anti-spam et répond avec succès sans enregistrement", async () => {
        const req = new NextRequest("http://localhost:3000/api/b2b-lead", {
            method: "POST",
            body: JSON.stringify({
                structureType: "creche",
                structureName: "Bot Spammer",
                contactName: "Robot",
                email: "bot@spam.com",
                phone: "0100000000",
                quantityRange: "50+",
                honeypot: "I am a spammer bot",
            }),
            headers: { "Content-Type": "application/json" },
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
    });

    it("4. Enregistre une demande de devis B2B valide", async () => {
        const req = new NextRequest("http://localhost:3000/api/b2b-lead", {
            method: "POST",
            body: JSON.stringify({
                structureType: "ecole",
                structureName: "École Maternelle Victor Hugo",
                contactName: "Michel Dupont",
                email: "direction@ecole-victorhugo.fr",
                phone: "0322001122",
                postalCode: "80000",
                city: "Amiens",
                quantityRange: "10-30",
                message: "Projet d'éveil au langage oral pour 3 classes de petite section.",
            }),
            headers: { "Content-Type": "application/json" },
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.leadId).toBeDefined();
    });
});
