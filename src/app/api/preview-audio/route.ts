// =============================================
// Route API : /api/preview-audio
// =============================================
// Cette route génère un court extrait audio (2 phrases)
// à partir du texte de l'histoire naaya via ElevenLabs.
// Utilisée pour l'écoute instantanée dans le Studio naaya.
//
// CONFORMITÉ RGPD :
// - Le texte est nettoyé par `sanitizeTextForTTS` pour éliminer toute donnée personnelle
// - Seule la voix officielle studio 'Lily' est utilisée (aucun traitement biométrique utilisateur)
// =============================================

import { NextRequest, NextResponse } from "next/server";
import { sanitizeTextForTTS } from "@/lib/anonymizer";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const rawText = body.text || body.storyText || "";

        if (!rawText || typeof rawText !== "string" || !rawText.trim()) {
            return NextResponse.json(
                { error: "Le texte de l'histoire est requis pour l'aperçu audio." },
                { status: 400 }
            );
        }

        const apiKey = process.env.ELEVENLABS_API_KEY;
        const voiceId = process.env.ELEVENLABS_VOICE_ID || "pFZP5JQG7iQjIQuC4Bku"; // Voix Lily par défaut

        if (!apiKey) {
            console.error("[preview-audio] ❌ ELEVENLABS_API_KEY manquante dans .env.local");
            return NextResponse.json(
                { error: "Configuration audio incomplète côté serveur (clé manquante)." },
                { status: 500 }
            );
        }

        // Nettoyage RGPD et suppression du markdown
        const sanitizedRaw = sanitizeTextForTTS(rawText);
        const cleanedText = sanitizedRaw
            .replace(/\*\*/g, "")
            .replace(/[#*_~`]/g, "")
            .trim();

        const sentences = cleanedText.split(/([.!?]+)/);
        let previewSnippet = "";

        if (sentences.length >= 2) {
            // Reconstituer les 2 premières phrases avec leur ponctuation
            previewSnippet = (sentences[0] + (sentences[1] || "") + " " + (sentences[2] || "") + (sentences[3] || "")).trim();
        }

        // Si le texte n'a pas de ponctuation claire ou est trop court, limiter à 200 caractères
        if (!previewSnippet || previewSnippet.length < 20) {
            previewSnippet = cleanedText.slice(0, 200).trim();
        } else if (previewSnippet.length > 250) {
            previewSnippet = previewSnippet.slice(0, 250).trim() + "...";
        }

        console.info(`[preview-audio] 🎙️ Génération de l'extrait (${previewSnippet.length} caractères) avec la voix ${voiceId}...`);

        const elevenLabsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;
        const response = await fetch(elevenLabsUrl, {
            method: "POST",
            headers: {
                "xi-api-key": apiKey,
                "Content-Type": "application/json",
                "Accept": "audio/mpeg",
            },
            body: JSON.stringify({
                text: previewSnippet,
                model_id: "eleven_multilingual_v2",
                voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.75,
                    style: 0.35,
                    use_speaker_boost: true,
                },
            }),
        });

        if (!response.ok) {
            const errorDetails = await response.text();
            console.error(`[preview-audio] ❌ Erreur ElevenLabs (${response.status}) :`, errorDetails);
            return NextResponse.json(
                { error: `Erreur du service vocal (${response.status}).` },
                { status: response.status }
            );
        }

        const audioArrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(audioArrayBuffer);

        return new NextResponse(buffer, {
            status: 200,
            headers: {
                "Content-Type": "audio/mpeg",
                "Content-Length": buffer.length.toString(),
                "Cache-Control": "public, max-age=600",
            },
        });

    } catch (error: any) {
        console.error("[preview-audio] ❌ Exception inattendue :", error);
        return NextResponse.json(
            { error: error.message || "Erreur interne lors de la synthèse vocale." },
            { status: 500 }
        );
    }
}
