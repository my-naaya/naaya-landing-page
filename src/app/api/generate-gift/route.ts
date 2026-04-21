import { NextRequest, NextResponse } from "next/server";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";
// getFirestore permet d'écrire dans la base de données Firestore côté serveur
import { getFirestore } from "firebase-admin/firestore";
import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

// ─────────────────────────────────────────────
// 1. INITIALISATION DE FIREBASE ADMIN
// ─────────────────────────────────────────────
function getFirebaseAdminApp() {
    if (getApps().length > 0) {
        return getApps()[0];
    }

    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
    const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

    if (!projectId || !clientEmail || !privateKey || !storageBucket) {
        throw new Error(
            "Variables Firebase Admin manquantes. Vérifiez : " +
            "FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY dans .env.local"
        );
    }

    return initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
        storageBucket,
    });
}

// ─────────────────────────────────────────────
// 2. HANDLER PRINCIPAL — POST /api/generate-gift
// ─────────────────────────────────────────────
export async function POST(req: NextRequest) {
    try {
        const { firstName, email, culture, theme } = await req.json();

        if (!firstName || !email || !culture || !theme) {
            return NextResponse.json(
                { error: "Paramètres manquants : firstName, email, culture, theme sont requis." },
                { status: 400 }
            );
        }

        const geminiKey = process.env.GEMINI_API_KEY;
        const elevenLabsKey = process.env.ELEVENLABS_API_KEY;
        const elevenLabsVoiceId = process.env.ELEVENLABS_VOICE_ID;
        const brevoKey = process.env.BREVO_API_KEY;

        if (!geminiKey) throw new Error("Clé GEMINI_API_KEY manquante");
        if (!elevenLabsKey || !elevenLabsVoiceId) throw new Error("Clés ElevenLabs manquantes");
        if (!brevoKey) throw new Error("Clé Brevo manquante");

        // ─────────────────────────────────────────────
        // ÉTAPE 1 : Générer le texte avec l'IA (Gemini)
        // ─────────────────────────────────────────────
        console.log("[generate-gift] Étape 1 : Génération du texte IA...");
        // gemini-2.0-flash-lite est le modèle le plus rapide et léger disponible
        // avec cette clé API. L'endpoint v1beta est le seul supporté.
        const google = createGoogleGenerativeAI({ apiKey: geminiKey });
        
        const prompt = `Tu es Naaya, conteuse magique. Rédige un extrait court pour ${firstName}, culture ${culture}, thème ${theme}. Ton doux et bienveillant. Limite à 100 mots maximum.`;

        const { text: storyText } = await generateText({
            model: google('gemini-2.0-flash-lite'),
            prompt: prompt,
        });

        console.log("[generate-gift] Texte généré :", storyText);

        // ─────────────────────────────────────────────
        // ÉTAPE 2 : Générer l'audio avec ElevenLabs TTS
        // ─────────────────────────────────────────────
        console.log("[generate-gift] Étape 2 : Appel ElevenLabs TTS...");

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
                    text: storyText,
                    model_id: "eleven_multilingual_v2",
                    voice_settings: {
                        stability: 0.5,
                        similarity_boost: 0.75,
                        style: 0.3,
                        use_speaker_boost: true,
                    },
                }),
            }
        );

        if (!elevenLabsResponse.ok) {
            const errorText = await elevenLabsResponse.text();
            throw new Error(`ElevenLabs API error: ${errorText}`);
        }

        const audioBuffer = Buffer.from(await elevenLabsResponse.arrayBuffer());

        // ─────────────────────────────────────────────
        // ÉTAPE 3 : Sauvegarder sur Firebase Storage
        // ─────────────────────────────────────────────
        console.log("[generate-gift] Étape 3 : Upload Firebase Storage...");

        const adminApp = getFirebaseAdminApp();
        const storage = getStorage(adminApp);
        const bucket = storage.bucket();

        const timestamp = Date.now();
        const fileName = `cadeaux_salon/naaya_cadeau_${timestamp}.mp3`;
        const file = bucket.file(fileName);

        await file.save(audioBuffer, {
            metadata: {
                contentType: "audio/mpeg",
                metadata: {
                    generatedAt: new Date().toISOString(),
                    recipientEmail: email,
                    recipientName: firstName,
                    culture,
                    theme
                },
            },
        });

        const [signedUrl] = await file.getSignedUrl({
            action: "read",
            expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        });

        // ─────────────────────────────────────────────
        // ÉTAPE 4 : Sauvegarder les métadonnées dans Firestore
        //           Collection : gift_generations
        //           Cette étape crée une trace permanente de chaque génération.
        // ─────────────────────────────────────────────
        console.log("[generate-gift] Étape 4 : Sauvegarde dans Firestore...");

        const firestore = getFirestore(adminApp);
        const giftDocRef = await firestore.collection("gift_generations").add({
            // Informations sur le destinataire
            recipientName: firstName,
            recipientEmail: email,
            // Paramètres de génération
            culture,
            theme,
            // Contenu généré
            storyText,
            // Lien vers le fichier audio dans Firebase Storage
            audioUrl: signedUrl,
            // Chemin du fichier dans le bucket Storage (utile pour retrouver le fichier)
            storagePath: fileName,
            // Statut de la génération
            status: "completed",
            // Horodatages
            createdAt: new Date().toISOString(),
            generatedAt: new Date(),
        });

        console.log("[generate-gift] ✅ Document Firestore créé :", giftDocRef.id);

        // ─────────────────────────────────────────────
        // ÉTAPE 5 : Envoyer l'email via Brevo
        // ─────────────────────────────────────────────
        console.log("[generate-gift] Étape 5 : Envoi email Brevo...");

        const htmlContent = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>La surprise Naaya de ${firstName}</title>
</head>
<body style="margin:0; padding:40px 20px; background-color:#fffce8; font-family: sans-serif;">
  <table width="600" align="center" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:20px; box-shadow: 0 4px 30px rgba(0,0,0,0.08); overflow:hidden;">
    <tr>
      <td style="background-color:#e94e16; padding: 40px; text-align:center;">
        <h1 style="margin:0; color:#ffffff; font-size:24px;">✨ La surprise magique de ${firstName} !</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 40px;">
        <p style="color:#1a281f; font-size:16px;">Bonjour,</p>
        <p style="color:#1a281f; font-size:16px;">Voici le court conte généré spécialement pour vous sur le thème <strong>${theme}</strong> (Culture: ${culture}).</p>
        <p style="color:#1a281f; font-size:16px; font-style:italic; padding:15px; background-color:#f9f9f9; border-left:4px solid #e94e16;">
          "${storyText}"
        </p>
        <div style="text-align:center; margin: 30px 0;">
          <a href="${signedUrl}" style="background-color:#e94e16; color:#ffffff; text-decoration:none; padding:16px 40px; border-radius:50px; font-weight:bold;">🎧 Écouter l'audio</a>
        </div>
        <p style="color:#888; font-size:13px; text-align:center;">Le lien est valable 7 jours.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

        const brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "api-key": brevoKey,
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            body: JSON.stringify({
                sender: { name: "Naaya · Le Salon", email: "contact@my-naaya.com" },
                to: [{ email: email, name: firstName }],
                subject: `✨ La surprise Naaya de ${firstName} est arrivée !`,
                htmlContent,
                tags: ["naaya-salon"],
            }),
        });

        if (!brevoResponse.ok) {
            throw new Error(`Erreur Brevo: ${await brevoResponse.text()}`);
        }

        console.log("[generate-gift] ✅ Pipeline terminé avec succès.");

        return NextResponse.json({
            success: true,
            audioUrl: signedUrl,
            storyText,
            // ID du document créé dans Firestore (utile pour débogage)
            giftId: giftDocRef.id,
        });

    } catch (error: any) {
        console.error("[generate-gift] ❌ Erreur:", error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
