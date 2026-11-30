import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { POST as deleteVoicePost } from "../src/app/api/user/delete-voice/route";
import * as firebaseAdmin from "../src/lib/firebase-admin";
import { hashIdentifier } from "../src/lib/anonymizer";

// Mocks Storage et Firestore
const mockFileExists = vi.fn();
const mockFileGetMetadata = vi.fn();
const mockFileDelete = vi.fn();
const mockUserDocGet = vi.fn();

vi.mock("firebase-admin/storage", () => ({
    getStorage: vi.fn(() => ({
        bucket: vi.fn(() => ({
            file: vi.fn(() => ({
                exists: mockFileExists,
                getMetadata: mockFileGetMetadata,
                delete: mockFileDelete,
            })),
        })),
    })),
}));

vi.mock("../src/lib/firebase-admin", async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        getFirebaseAdminApp: vi.fn(() => ({})),
        getAuthenticatedUser: vi.fn(),
        getAdminFirestore: vi.fn(() => ({
            collection: vi.fn(() => ({
                doc: vi.fn(() => ({
                    get: mockUserDocGet,
                })),
            })),
        })),
    };
});

function createDeleteVoiceRequest(body: unknown) {
    return new NextRequest("http://localhost:3000/api/user/delete-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
}

describe("Route API Suppression Vocale /api/user/delete-voice (RGPD Art. 17)", () => {
    const originalEnv = process.env;
    const originalFetch = globalThis.fetch;

    beforeEach(() => {
        vi.clearAllMocks();
        process.env = {
            ...originalEnv,
            RGPD_HASH_SALT: "test-salt-123",
            ELEVENLABS_VOICE_ID: "pFZP5JQG7iQjIQuC4Bku",
            ELEVENLABS_API_KEY: "test-elevenlabs-key",
            NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "naaya-test.appspot.com",
        };
        mockFileExists.mockResolvedValue([true]);
        mockFileDelete.mockResolvedValue([{}]);
        mockUserDocGet.mockResolvedValue({ exists: false, data: () => null });
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            text: async () => "",
        } as unknown as Response);
    });

    afterEach(() => {
        process.env = originalEnv;
        globalThis.fetch = originalFetch;
    });

    it("retourne 401 si l'utilisateur n'est pas authentifié", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue(null);

        const res = await deleteVoicePost(createDeleteVoiceRequest({ fileName: "histoires/test.mp3" }));
        expect(res.status).toBe(401);
        expect(mockFileDelete).not.toHaveBeenCalled();
    });

    it("retourne 400 si aucun paramètre fileName ou voiceId n'est transmis", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-1",
            email: "parent@example.com",
        } as any);

        const res = await deleteVoicePost(createDeleteVoiceRequest({}));
        expect(res.status).toBe(400);
    });

    it("interdit les traversées de chemin (path traversal)", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-1",
            email: "parent@example.com",
        } as any);

        for (const badPath of ["../etc/passwd", "/histoires/test.mp3", "histoires\\..\\secret.mp3"]) {
            const res = await deleteVoicePost(createDeleteVoiceRequest({ fileName: badPath }));
            expect(res.status).toBe(400);
        }
        expect(mockFileDelete).not.toHaveBeenCalled();
    });

    it("refuse (403) l'accès hors du dossier histoires/ pour un non-admin", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-1",
            email: "parent@example.com",
        } as any);

        const res = await deleteVoicePost(createDeleteVoiceRequest({ fileName: "private/autre.mp3" }));
        expect(res.status).toBe(403);
        expect(mockFileDelete).not.toHaveBeenCalled();
    });

    it("refuse (403) si le fichier Storage n'a pas de recipientHash (mode fail-closed)", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-1",
            email: "parent@example.com",
        } as any);
        mockFileGetMetadata.mockResolvedValue([{ metadata: {} }]);

        const res = await deleteVoicePost(createDeleteVoiceRequest({ fileName: "histoires/orphan.mp3" }));
        expect(res.status).toBe(403);
        expect(mockFileDelete).not.toHaveBeenCalled();
    });

    it("refuse (403) si le fichier Storage appartient à un autre compte", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-1",
            email: "parent@example.com",
        } as any);
        mockFileGetMetadata.mockResolvedValue([
            { metadata: { recipientHash: hashIdentifier("autre@example.com") } },
        ]);

        const res = await deleteVoicePost(createDeleteVoiceRequest({ fileName: "histoires/other.mp3" }));
        expect(res.status).toBe(403);
        expect(mockFileDelete).not.toHaveBeenCalled();
    });

    it("refuse (403) si le jeton non-admin ne contient pas d'email", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-no-email",
        } as any);

        const res = await deleteVoicePost(createDeleteVoiceRequest({ fileName: "histoires/test.mp3" }));
        expect(res.status).toBe(403);
        expect(mockFileDelete).not.toHaveBeenCalled();
    });

    it("supprime le fichier Storage (200) quand recipientHash correspond à l'utilisateur", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-1",
            email: "parent@example.com",
        } as any);
        mockFileGetMetadata.mockResolvedValue([
            { metadata: { recipientHash: hashIdentifier("parent@example.com") } },
        ]);

        const res = await deleteVoicePost(createDeleteVoiceRequest({ fileName: "histoires/mon_conte.mp3" }));
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.details.storageDeleted).toBe(true);
        expect(mockFileDelete).toHaveBeenCalledTimes(1);
    });

    it("autorise un administrateur à supprimer un fichier sans recipientHash", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "admin-1",
            email: "admin@my-naaya.com",
            admin: true,
        } as any);

        const res = await deleteVoicePost(createDeleteVoiceRequest({ fileName: "histoires/legacy.mp3" }));
        expect(res.status).toBe(200);
        expect(mockFileDelete).toHaveBeenCalledTimes(1);
    });

    it("retourne 400 si le format du voiceId est invalide", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-1",
            email: "parent@example.com",
        } as any);

        const res = await deleteVoicePost(createDeleteVoiceRequest({ voiceId: "../admin/purge" }));
        expect(res.status).toBe(400);
        expect(globalThis.fetch).not.toHaveBeenCalled();
    });

    it("protège la voix studio officielle (403) contre toute suppression", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "admin-1",
            email: "admin@my-naaya.com",
            admin: true,
        } as any);

        const res = await deleteVoicePost(createDeleteVoiceRequest({ voiceId: "pFZP5JQG7iQjIQuC4Bku" }));
        expect(res.status).toBe(403);
        expect(globalThis.fetch).not.toHaveBeenCalled();
    });

    it("refuse (403) la suppression d'un voiceId qui n'appartient pas au profil Firestore du parent", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-1",
            email: "parent@example.com",
        } as any);
        mockUserDocGet.mockResolvedValue({
            exists: true,
            data: () => ({ voiceId: "voice_parent_123" }),
        });

        const res = await deleteVoicePost(createDeleteVoiceRequest({ voiceId: "voice_autre_999" }));
        expect(res.status).toBe(403);
        expect(globalThis.fetch).not.toHaveBeenCalled();
    });

    it("purge le voiceId chez ElevenLabs (200) s'il appartient à l'utilisateur connecté", async () => {
        vi.mocked(firebaseAdmin.getAuthenticatedUser).mockResolvedValue({
            uid: "user-1",
            email: "parent@example.com",
        } as any);
        mockUserDocGet.mockResolvedValue({
            exists: true,
            data: () => ({ voiceId: "voice_parent_123" }),
        });

        const res = await deleteVoicePost(createDeleteVoiceRequest({ voiceId: "voice_parent_123" }));
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.details.voiceProfilePurged).toBe(true);
        expect(globalThis.fetch).toHaveBeenCalledWith(
            "https://api.elevenlabs.io/v1/voices/voice_parent_123",
            expect.objectContaining({ method: "DELETE" })
        );
    });
});
