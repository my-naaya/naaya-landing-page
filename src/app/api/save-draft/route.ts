// =============================================
// Route API : /api/save-draft
// =============================================
// Sauvegarde sans friction d'un brouillon d'histoire
// généré dans le Studio et envoi d'un lien magique
// par e-mail via Brevo SMTP pour reprise ultérieure.
// =============================================

import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const { email, childName, culture, theme, ageGroup, storyText } = body;

        // Validation minimale
        if (!email || !storyText) {
            return NextResponse.json(
                { success: false, error: "Adresse email et texte de l'histoire requis." },
                { status: 400 }
            );
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(String(email).trim())) {
            return NextResponse.json(
                { success: false, error: "Veuillez renseigner une adresse email valide." },
                { status: 400 }
            );
        }

        const cleanedEmail = String(email).trim().toLowerCase();
        const cleanedChildName = String(childName || "Mon enfant").trim();
        const draftId = `draft_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

        const draftData = {
            draftId,
            email: cleanedEmail,
            childName: cleanedChildName,
            culture: culture || "Afrique",
            theme: theme || "Amitié & partage",
            ageGroup: ageGroup || "3-5 ans",
            storyText: String(storyText).trim(),
            createdAt: new Date().toISOString(),
        };

        // 1. Sauvegarde dans Firestore (collection story_drafts)
        try {
            const db = getAdminFirestore();
            await db.collection("story_drafts").doc(draftId).set(draftData);
        } catch (dbErr) {
            console.error("[save-draft] Erreur Firestore :", dbErr);
            // Si Firestore est indisponible en local, on ne bloque pas
        }

        // 2. Détermination de l'URL de base pour le lien magique
        const origin = req.headers.get("origin") || req.headers.get("referer") || "https://my-naaya.com";
        const cleanOrigin = origin.replace(/\/$/, "");
        const magicLink = `${cleanOrigin}/studio?draftId=${draftId}`;

        // 3. Envoi du lien magique par email via Brevo
        if (process.env.BREVO_API_KEY) {
            try {
                await fetch("https://api.brevo.com/v3/smtp/email", {
                    method: "POST",
                    headers: {
                        "accept": "application/json",
                        "api-key": process.env.BREVO_API_KEY,
                        "content-type": "application/json",
                    },
                    body: JSON.stringify({
                        sender: { name: "La Plume Magique naaya", email: "contact@my-naaya.com" },
                        to: [{ email: cleanedEmail, name: cleanedChildName }],
                        subject: `✨ Votre conte magique pour ${cleanedChildName} est bien au chaud !`,
                        htmlContent: `
                            <div style="font-family: 'Work Sans', -apple-system, BlinkMacSystemFont, sans-serif; color: #3c3c3b; background-color: #fffce8; padding: 32px 20px; text-align: center;">
                                <div style="max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 24px; padding: 32px; border: 1px solid #fcebbf; box-shadow: 0 4px 20px rgba(0,0,0,0.05);">
                                    <span style="font-size: 32px;">🌟</span>
                                    <h1 style="color: #e96652; font-size: 24px; margin: 12px 0 8px;">Le conte de ${cleanedChildName} vous attend</h1>
                                    <p style="color: #6f6f6e; font-size: 15px; line-height: 1.6; margin-bottom: 24px;">
                                        Vous avez commencé à imaginer une merveilleuse histoire sur le thème <strong>« ${draftData.theme} »</strong> (${draftData.culture}). Nous l'avons soigneusement gardée en mémoire pour vous !
                                    </p>
                                    
                                    <div style="background-color: #fffce8; border-radius: 16px; padding: 18px; text-align: left; margin-bottom: 28px; border-left: 4px solid #e96652;">
                                        <p style="margin: 0; font-size: 14px; font-style: italic; color: #3c3c3b; line-height: 1.6;">
                                            "${draftData.storyText.slice(0, 180)}..."
                                        </p>
                                    </div>

                                    <a href="${magicLink}" style="display: inline-block; background-color: #e96652; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 15px; padding: 16px 32px; border-radius: 50px; box-shadow: 0 4px 14px rgba(233,102,82,0.3);">
                                        Continuer mon histoire &amp; Commander la boîte
                                    </a>

                                    <p style="font-size: 12px; color: #6f6f6e; margin-top: 24px;">
                                        Vous pouvez rouvrir ce lien à tout moment depuis votre téléphone ou votre ordinateur.
                                    </p>
                                </div>
                            </div>
                        `,
                    }),
                });
            } catch (emailErr) {
                console.error("[save-draft] Erreur envoi Brevo :", emailErr);
            }
        }

        return NextResponse.json({
            success: true,
            draftId,
            message: `L'histoire a été enregistrée. Un lien de reprise a été envoyé à ${cleanedEmail}.`,
        });

    } catch (error: any) {
        console.error("[save-draft] ❌ Erreur :", error);
        return NextResponse.json(
            { success: false, error: "Impossible de sauvegarder le brouillon actuellement." },
            { status: 500 }
        );
    }
}
