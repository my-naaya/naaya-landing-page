// =============================================
// Route API : /api/generate-audio
// =============================================
// Ce fichier orchestre le pipeline complet en 3 étapes :
//   1. Appelle ElevenLabs pour transformer le texte en audio (TTS)
//   2. Sauvegarde l'audio sur Firebase Storage et génère une URL publique
//   3. Envoie un email via Brevo (API v3) avec le lien de l'audio
//
// Appelé uniquement côté SERVEUR (Next.js Route Handler).
// Les clés API ne sont JAMAIS exposées au navigateur.
// =============================================

import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdminApp } from "@/lib/firebase-admin";
import { getStorage } from "firebase-admin/storage";
import { getAudioThemeByCulture } from "@/config/audioThemes";
import { sanitizeTextForTTS, generateAnonymousVoiceSessionId, hashIdentifier } from "@/lib/anonymizer";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

// ─────────────────────────────────────────────
// 2. HANDLER PRINCIPAL — POST /api/generate-audio
//    Reçoit : { storyText, recipientEmail, recipientName, storyTitle?, culture? }
//    Retourne : { success, audioUrl } ou { error }
// ─────────────────────────────────────────────
export async function POST(req: NextRequest) {
    try {
        // Protection anti-abus : limitation du nombre de générations par IP
        const clientIp = getClientIp(req);
        const rateLimit = checkRateLimit(`audio:${clientIp}`, 5, 10 * 60 * 1000);
        if (!rateLimit.success) {
            return NextResponse.json(
                { error: "Limite de génération audio atteinte. Veuillez patienter avant de réessayer." },
                { status: 429 }
            );
        }

        // Extraire les paramètres du corps de la requête
        const { storyText, recipientEmail, recipientName, storyTitle, culture } = await req.json();

        // ── Validation des paramètres ──
        if (!storyText || !recipientEmail || !recipientName) {
            return NextResponse.json(
                { error: "Paramètres manquants : storyText, recipientEmail, recipientName sont requis." },
                { status: 400 }
            );
        }

        // Vérifier les clés API
        const elevenLabsKey = process.env.ELEVENLABS_API_KEY;
        const elevenLabsVoiceId = process.env.ELEVENLABS_VOICE_ID || "pFZP5JQG7iQjIQuC4Bku"; // Voix Lily par défaut
        const brevoKey = process.env.BREVO_API_KEY;

        if (!elevenLabsKey) {
            return NextResponse.json(
                { error: "Clés ElevenLabs manquantes dans .env.local" },
                { status: 500 }
            );
        }
        if (!brevoKey) {
            return NextResponse.json(
                { error: "Clé Brevo manquante dans .env.local" },
                { status: 500 }
            );
        }

        const audioTheme = getAudioThemeByCulture(culture);
        const sanitizedStoryText = sanitizeTextForTTS(storyText);
        const anonymousSessionId = generateAnonymousVoiceSessionId();
        const hashedRecipient = hashIdentifier(recipientEmail);

        // ─────────────────────────────────────────────
        // ÉTAPE 1 : Générer l'audio avec ElevenLabs TTS
        //           L'API retourne un flux audio en MP3.
        // ─────────────────────────────────────────────
        console.log(`[generate-audio] Étape 1 : Appel ElevenLabs TTS (session: ${anonymousSessionId})...`);

        const elevenLabsResponse = await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${elevenLabsVoiceId}`,
            {
                method: "POST",
                headers: {
                    "xi-api-key": elevenLabsKey,
                    "Content-Type": "application/json",
                    "Accept": "audio/mpeg",
                },
                body: JSON.stringify({
                    text: sanitizedStoryText,
                    model_id: "eleven_multilingual_v2", // Modèle multilingue (français compris)
                    voice_settings: {
                        stability: 0.5,        // Stabilité de la voix (0-1)
                        similarity_boost: 0.75, // Ressemblance à la voix choisie (0-1)
                        style: 0.3,             // Style expressif (0-1)
                        use_speaker_boost: true, // Boost qualité
                    },
                }),
            }
        );

        if (!elevenLabsResponse.ok) {
            const errorText = await elevenLabsResponse.text();
            console.error("[generate-audio] Erreur ElevenLabs:", errorText);
            throw new Error(`ElevenLabs API error (${elevenLabsResponse.status}): ${errorText}`);
        }

        // Convertir la réponse en tableau d'octets (Buffer)
        const audioBuffer = Buffer.from(await elevenLabsResponse.arrayBuffer());
        console.log("[generate-audio] ✅ Audio généré, taille:", audioBuffer.length, "octets");

        // ─────────────────────────────────────────────
        // ÉTAPE 2 : Sauvegarder l'audio sur Firebase Storage
        //           Génère un nom de fichier unique avec un timestamp.
        // ─────────────────────────────────────────────
        console.log("[generate-audio] Étape 2 : Upload sur Firebase Storage...");

        const adminApp = getFirebaseAdminApp();
        const storage = getStorage(adminApp);
        const bucket = storage.bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);

        // Nom du fichier : "histoires/naaya_histoire_<timestamp>.mp3"
        const timestamp = Date.now();
        const fileName = `histoires/naaya_histoire_${timestamp}.mp3`;
        const file = bucket.file(fileName);

        // Uploader le buffer audio en tant que fichier MP3 public
        await file.save(audioBuffer, {
            metadata: {
                contentType: "audio/mpeg",
                // Métadonnées pseudonymisées pour préserver la vie privée
                metadata: {
                    generatedAt: new Date().toISOString(),
                    anonymousSessionId,
                    recipientHash: hashedRecipient,
                    storyTitle: storyTitle || "Histoire naaya",
                    culture: audioTheme.cultureName,
                    themeTitle: audioTheme.title,
                    voice: "Lily",
                },
            },
        });

        // Rendre le fichier accessible publiquement (URL signée de 7 jours)
        // Note : 7 jours = assez de temps pour que l'utilisateur écoute l'histoire
        const [signedUrl] = await file.getSignedUrl({
            action: "read",
            expires: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 jours en millisecondes
        });

        console.log("[generate-audio] ✅ Fichier uploadé, URL:", signedUrl);

        // ─────────────────────────────────────────────
        // ÉTAPE 3 : Envoyer l'email via Brevo API v3
        //           Expéditeur : contact@my-naaya.com
        //           Contenu : lien direct vers l'audio Firebase
        // ─────────────────────────────────────────────
        console.log("[generate-audio] Étape 3 : Envoi email Brevo...");

        const emailTitle = storyTitle || "votre histoire naaya";

        // Corps de l'email en HTML (format riche avec couleurs naaya)
        const htmlContent = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Votre histoire naaya est prête !</title>
</head>
<body style="margin:0; padding:0; background-color:#fffce8; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fffce8; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background-color:#ffffff; border-radius:20px; overflow:hidden; box-shadow: 0 4px 30px rgba(0,0,0,0.08);">
          
          <!-- En-tête colorée -->
          <tr>
            <td style="background-color:#e94e16; padding: 40px 40px 30px; text-align:center;">
              <p style="margin:0; color:#fffce8; font-size:13px; letter-spacing:3px; text-transform:uppercase; font-weight:600;">naaya</p>
              <h1 style="margin: 12px 0 0; color:#ffffff; font-size:28px; font-weight:800; line-height:1.3;">
                🎙️ Votre histoire est prête !
              </h1>
            </td>
          </tr>

          <!-- Corps du message -->
          <tr>
            <td style="padding: 40px;">
              <p style="margin:0 0 16px; color:#1a281f; font-size:16px; line-height:1.6;">
                Bonjour <strong>${recipientName}</strong>,
              </p>
              <p style="margin:0 0 24px; color:#1a281f; font-size:16px; line-height:1.6;">
                La version audio de <strong>${emailTitle}</strong> vient d&apos;être créée avec la voix douce de Lily ✨<br>
                ${audioTheme.emoji} <strong>Univers sonore :</strong> ${audioTheme.cultureName} · ${audioTheme.title}<br>
                Elle est prête à être écoutée et partagée avec votre enfant !
              </p>

              <!-- Bouton principal -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 10px 0 30px;">
                    <a href="${signedUrl}"
                       style="display:inline-block; background-color:#e94e16; color:#ffffff; text-decoration:none; font-size:17px; font-weight:700; padding:16px 40px; border-radius:50px; letter-spacing:0.3px;">
                      🎧 Écouter l'histoire
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px; color:#888; font-size:13px; line-height:1.5;">
                Ce lien est valable pendant 7 jours. Vous pouvez le partager avec votre enfant ou le télécharger directement.
              </p>
              <p style="margin:0; color:#aaa; font-size:12px; word-break:break-all;">
                Lien direct : <a href="${signedUrl}" style="color:#e94e16;">${signedUrl.substring(0, 80)}...</a>
              </p>
            </td>
          </tr>

          <!-- Pied de page -->
          <tr>
            <td style="background-color:#1a281f; padding: 24px 40px; text-align:center;">
              <p style="margin:0; color:#fffce8; font-size:13px; line-height:1.6; opacity:0.8;">
                naaya · La boîte à histoires qui fait voyager les enfants<br>
                <a href="https://my-naaya.com" style="color:#f6deae; text-decoration:none;">my-naaya.com</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

        // Version texte brut (alternative sans HTML)
        const textContent = `Bonjour ${recipientName},\n\nVotre histoire naaya "${emailTitle}" est prête !\n\nÉcoutez-la ici : ${signedUrl}\n\nCe lien est valable 7 jours.\n\nL'équipe naaya\nhttps://my-naaya.com`;

        // Appel à l'API Brevo v3 — endpoint d'envoi transactionnel
        const brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "api-key": brevoKey,
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            body: JSON.stringify({
                // Expéditeur officiel naaya
                sender: {
                    name: "naaya · La boîte à histoires",
                    email: "contact@my-naaya.com",
                },
                // Destinataire
                to: [
                    {
                        email: recipientEmail,
                        name: recipientName,
                    },
                ],
                // Objet de l'email
                subject: `🎙️ Votre histoire naaya est prête, ${recipientName} !`,
                // Corps HTML
                htmlContent,
                // Corps texte (fallback si le client mail ne supporte pas HTML)
                textContent,
                // Tags pour retrouver cet email dans le tableau de bord Brevo
                tags: ["naaya-audio", "histoire-generee"],
                // Paramètres de suivi
                headers: {
                    "X-Naaya-Type": "audio-delivery",
                },
            }),
        });

        if (!brevoResponse.ok) {
            const brevoError = await brevoResponse.json();
            console.error("[generate-audio] Erreur Brevo:", brevoError);
            throw new Error(`Brevo API error (${brevoResponse.status}): ${JSON.stringify(brevoError)}`);
        }

        const brevoData = await brevoResponse.json();
        console.log("[generate-audio] ✅ Email envoyé, ID Brevo:", brevoData.messageId);

        // ─────────────────────────────────────────────
        // SUCCÈS : Retourner l'URL de l'audio au client
        // ─────────────────────────────────────────────
        return NextResponse.json({
            success: true,
            audioUrl: signedUrl,
            fileName,
            emailSent: true,
            brevoMessageId: brevoData.messageId,
        });

    } catch (error: any) {
        // Journaliser l'erreur côté serveur et retourner un message clair au client
        console.error("[generate-audio] ❌ Erreur pipeline:", error.message);
        return NextResponse.json(
            {
                error: error.message || "Une erreur inattendue est survenue.",
                success: false,
            },
            { status: 500 }
        );
    }
}
