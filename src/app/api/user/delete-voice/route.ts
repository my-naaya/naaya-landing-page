// =============================================
// Route API : /api/user/delete-voice
// =============================================
// Cette route implémente le Droit à l'effacement / Droit à l'oubli
// (Article 17 du RGPD) pour les données audio et vocales des utilisateurs.
//
// Elle permet :
// 1. De supprimer un fichier audio spécifique généré ou enregistré dans Firebase Storage
// 2. D'envoyer si nécessaire une demande de purge de l'ID vocal auprès du prestataire TTS (ElevenLabs)
// =============================================

import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdminApp, getAuthenticatedUser, getAdminFirestore } from "@/lib/firebase-admin";
import { getStorage } from "firebase-admin/storage";
import { hashIdentifier } from "@/lib/anonymizer";

export const dynamic = "force-dynamic";

// Format strict autorisé pour un identifiant vocal ElevenLabs (empêche toute injection dans l'URL)
const VOICE_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

export async function POST(req: NextRequest) {
    try {
        // Sécurité : authentification Firebase Auth obligatoire pour éviter tout IDOR
        const authenticatedUser = await getAuthenticatedUser(req);
        if (!authenticatedUser) {
            return NextResponse.json(
                { error: "Non autorisé : authentification requise." },
                { status: 401 }
            );
        }

        const isAdmin = authenticatedUser.admin === true;
        const body = await req.json().catch(() => ({}));
        const { fileName, voiceId } = body;
        const userEmail = authenticatedUser.email;

        if (!fileName && !voiceId) {
            return NextResponse.json(
                { error: "Veuillez fournir au moins un 'fileName' ou un 'voiceId' à supprimer." },
                { status: 400 }
            );
        }

        const results = {
            storageDeleted: false,
            voiceProfilePurged: false,
            timestamp: new Date().toISOString(),
        };

        // ─────────────────────────────────────────────
        // 1. Suppression du fichier audio dans Firebase Storage
        // ─────────────────────────────────────────────
        if (fileName !== undefined) {
            if (typeof fileName !== "string" || !fileName.trim()) {
                return NextResponse.json(
                    { error: "Nom de fichier invalide." },
                    { status: 400 }
                );
            }

            // Sécurité : interdire les traversées de chemin et caractères de contrôle
            if (fileName.includes("..") || fileName.startsWith("/") || fileName.includes("\\")) {
                return NextResponse.json(
                    { error: "Nom de fichier invalide." },
                    { status: 400 }
                );
            }

            // Un utilisateur standard ne peut cibler que le dossier des histoires générées
            if (!isAdmin && !fileName.startsWith("histoires/")) {
                return NextResponse.json(
                    { error: "Non autorisé : accès interdit à ce répertoire." },
                    { status: 403 }
                );
            }

            try {
                const adminApp = getFirebaseAdminApp();
                const storage = getStorage(adminApp);
                const bucket = storage.bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
                const file = bucket.file(fileName);

                const [exists] = await file.exists();
                if (exists) {
                    // Vérification fail-closed : un non-admin doit prouver qu'il possède ce fichier
                    if (!isAdmin) {
                        if (!userEmail) {
                            return NextResponse.json(
                                { error: "Non autorisé : adresse email vérifiée requise." },
                                { status: 403 }
                            );
                        }

                        const [metadata] = await file.getMetadata();
                        const expectedHash = hashIdentifier(userEmail);
                        const fileHash = metadata.metadata?.recipientHash;

                        if (!fileHash || fileHash !== expectedHash) {
                            return NextResponse.json(
                                { error: "Non autorisé : ce fichier n'appartient pas à votre compte." },
                                { status: 403 }
                            );
                        }
                    }

                    await file.delete();
                    results.storageDeleted = true;
                    console.info(`[delete-voice] ✅ Fichier Storage supprimé : ${fileName}`);
                } else {
                    console.warn(`[delete-voice] ℹ️ Fichier non trouvé ou déjà purgé : ${fileName}`);
                    results.storageDeleted = true; // Déjà supprimé
                }
            } catch (storageErr: unknown) {
                console.error("[delete-voice] ❌ Erreur lors de la suppression Storage :", storageErr);
                return NextResponse.json(
                    { error: "Erreur lors de la suppression du fichier audio." },
                    { status: 500 }
                );
            }
        }

        // ─────────────────────────────────────────────
        // 2. Purge du profil vocal chez le prestataire (ElevenLabs) si voiceId spécifique
        // ─────────────────────────────────────────────
        if (voiceId !== undefined) {
            if (typeof voiceId !== "string" || !VOICE_ID_REGEX.test(voiceId)) {
                return NextResponse.json(
                    { error: "Identifiant vocal invalide." },
                    { status: 400 }
                );
            }

            const apiKey = process.env.ELEVENLABS_API_KEY;
            const defaultStudioVoiceId = process.env.ELEVENLABS_VOICE_ID;

            // Sécurité : interdire la suppression de la voix officielle studio partagée
            if (defaultStudioVoiceId && voiceId === defaultStudioVoiceId) {
                return NextResponse.json(
                    { error: "Impossible de supprimer la voix officielle studio partagée." },
                    { status: 403 }
                );
            }

            // Vérification fail-closed de propriété du voiceId dans Firestore pour les non-admins
            if (!isAdmin) {
                const db = getAdminFirestore();
                const userDoc = await db.collection("users").doc(authenticatedUser.uid).get();
                const userData = userDoc.exists ? userDoc.data() : null;
                const ownsVoice =
                    userData?.voiceId === voiceId ||
                    (Array.isArray(userData?.voiceIds) && userData.voiceIds.includes(voiceId));

                if (!ownsVoice) {
                    return NextResponse.json(
                        { error: "Non autorisé : ce profil vocal n'appartient pas à votre compte." },
                        { status: 403 }
                    );
                }
            }

            if (apiKey) {
                try {
                    const elRes = await fetch(`https://api.elevenlabs.io/v1/voices/${encodeURIComponent(voiceId)}`, {
                        method: "DELETE",
                        headers: {
                            "xi-api-key": apiKey,
                        },
                    });

                    if (elRes.ok) {
                        results.voiceProfilePurged = true;
                        console.info(`[delete-voice] ✅ Profil vocal supprimé chez le prestataire : ${voiceId}`);
                    } else {
                        const elErr = await elRes.text();
                        console.warn(`[delete-voice] ⚠️ Réponse ElevenLabs (${elRes.status}) :`, elErr);
                    }
                } catch (elFetchErr) {
                    console.error("[delete-voice] ❌ Erreur réseau lors de la suppression ElevenLabs :", elFetchErr);
                }
            }
        }

        return NextResponse.json({
            success: true,
            message: "Données vocales supprimées avec succès conformément au RGPD.",
            details: results,
        });

    } catch (error: unknown) {
        console.error("[delete-voice] ❌ Erreur inattendue :", error);
        return NextResponse.json(
            { error: "Erreur interne lors de la suppression." },
            { status: 500 }
        );
    }
}
