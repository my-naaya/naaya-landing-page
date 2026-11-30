import { describe, it, expect, vi } from "vitest";
import { generateAnonymousVoiceSessionId, sanitizeTextForTTS, hashIdentifier } from "@/lib/anonymizer";

describe("Module de Pseudonymisation & Sécurité Vocale (src/lib/anonymizer.ts)", () => {
    it("génère des identifiants de session vocale uniques, anonymes et préfixés", () => {
        const id1 = generateAnonymousVoiceSessionId();
        const id2 = generateAnonymousVoiceSessionId();

        expect(id1).toMatch(/^voice_anon_[a-f0-9]{32}$/);
        expect(id2).toMatch(/^voice_anon_[a-f0-9]{32}$/);
        expect(id1).not.toBe(id2);
    });

    it("supprime et obfusque les informations personnelles (email, téléphone) du texte transmis au TTS", () => {
        const rawTextWithPII = "Bonjour, contactez maman à maman@example.com ou au 06 12 34 56 78 pour écouter le conte de Léon.";
        const sanitized = sanitizeTextForTTS(rawTextWithPII);

        expect(sanitized).not.toContain("maman@example.com");
        expect(sanitized).not.toContain("06 12 34 56 78");
        expect(sanitized).toContain("[contact]");
        expect(sanitized).toContain("[numéro]");
        expect(sanitized).toContain("pour écouter le conte de Léon.");
    });

    it("génère un hash SHA-256 non réversible pour lier les métadonnées sans exposer l'email", () => {
        const email = "parent.test@example.com";
        const hash = hashIdentifier(email);

        expect(hash).toHaveLength(32);
        expect(hash).not.toContain("parent");
        expect(hash).not.toContain("example.com");

        // Déterminisme du hash pour un même salt
        const hash2 = hashIdentifier("  PARENT.TEST@example.com ");
        expect(hash2).toBe(hash);
    });

    it("lève une erreur explicite hors environnement de test si RGPD_HASH_SALT est absent", () => {
        const prevSalt = process.env.RGPD_HASH_SALT;
        vi.stubEnv("NODE_ENV", "production");
        delete process.env.RGPD_HASH_SALT;

        try {
            expect(() => hashIdentifier("parent@example.com")).toThrow("RGPD_HASH_SALT");
        } finally {
            vi.unstubAllEnvs();
            if (prevSalt !== undefined) process.env.RGPD_HASH_SALT = prevSalt;
        }
    });
});
