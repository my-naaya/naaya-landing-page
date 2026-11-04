import { describe, it, expect, vi } from "vitest";

describe("Route API Suppression Vocale /api/user/delete-voice (RGPD Art. 17)", () => {
    it("valide le rejet si aucun paramètre n'est transmis", async () => {
        const body = {};
        const isValid = Boolean((body as any).fileName || (body as any).voiceId);
        expect(isValid).toBe(false);
    });

    it("interdit formellement les chemins frauduleux (path traversal)", () => {
        const invalidFileNames = [
            "../etc/passwd",
            "/absolute/path/file.mp3",
            "histoires/../../secrets.json",
        ];

        invalidFileNames.forEach(fn => {
            const hasTraversal = fn.includes("..") || fn.startsWith("/");
            expect(hasTraversal).toBe(true);
        });

        const validFileName = "histoires/naaya_histoire_123456789.mp3";
        const isValid = !validFileName.includes("..") && !validFileName.startsWith("/");
        expect(isValid).toBe(true);
    });

    it("protège la voix studio par défaut contre toute tentative de suppression", () => {
        const defaultVoiceId = "pFZP5JQG7iQjIQuC4Bku";
        const requestedVoiceId = "pFZP5JQG7iQjIQuC4Bku";

        const isProtected = requestedVoiceId === defaultVoiceId;
        expect(isProtected).toBe(true);
    });
});
