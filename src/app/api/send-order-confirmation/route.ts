// =============================================
// Route API : /api/send-order-confirmation
// =============================================
// Envoie l'e-mail transactionnel de confirmation de
// commande via Brevo SMTP API dès la validation Stripe.
// Si la commande contient une histoire personnalisée
// conçue dans le Studio, elle est mise à l'honneur
// dans l'e-mail avec le prénom de l'enfant et son conte.
// =============================================

import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@/lib/firebase-admin";
import type { StoryCustomization } from "@/types/cart";

export const dynamic = "force-dynamic";

interface OrderItemPayload {
    name: string;
    price: number;
    quantity: number;
    customization?: StoryCustomization;
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const { sessionId, customerEmail, customerName, amountTotal, items } = body;

        // 1. Validation minimale
        if (!sessionId || !customerEmail) {
            return NextResponse.json(
                { success: false, error: "Identifiant de session et adresse e-mail requis." },
                { status: 400 }
            );
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(String(customerEmail).trim())) {
            return NextResponse.json(
                { success: false, error: "Adresse e-mail invalide." },
                { status: 400 }
            );
        }

        const cleanEmail = String(customerEmail).trim().toLowerCase();
        const safeItems: OrderItemPayload[] = Array.isArray(items) ? items : [];

        // 2. Détection d'une personnalisation de conte (Studio)
        const customizedItem = safeItems.find(
            (it) => it.customization && it.customization.childName
        );
        const customStory = customizedItem?.customization;

        // 3. Vérification d'idempotence via Firestore (évite les doublons lors des rafraîchissements)
        try {
            const db = getAdminFirestore();
            const confirmationRef = db.collection("order_confirmations").doc(sessionId);
            const docSnap = await confirmationRef.get();

            if (docSnap.exists) {
                return NextResponse.json({
                    success: true,
                    alreadySent: true,
                    message: "L'e-mail de confirmation a déjà été expédié.",
                });
            }
        } catch (dbErr) {
            // Si Firestore est momentanément inaccessible en environnement de test ou local, on continue l'envoi
            console.warn("[send-order-confirmation] Avertissement vérification Firestore :", dbErr);
        }

        // 4. Construction du sujet de l'e-mail
        const emailSubject = customStory?.childName
            ? `✨ Commande confirmée : l'aventure de ${customStory.childName} commence !`
            : "✨ Confirmation de votre commande naaya";

        // 5. Génération du HTML pour la liste des articles
        const itemsHtml = safeItems.length > 0
            ? safeItems.map((item) => `
                <div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #fae8c8; font-size: 14px;">
                    <div>
                        <strong style="color: #1a281f;">${item.name}</strong>
                        <div style="color: #777; font-size: 12px; margin-top: 2px;">Quantité : ${item.quantity}</div>
                    </div>
                    <div style="font-weight: bold; color: #1a281f; text-align: right;">
                        ${(item.price * item.quantity).toFixed(2).replace(".", ",")} €
                    </div>
                </div>
            `).join("")
            : `<div style="font-size: 14px; color: #666; padding: 12px 0;">Conteuse audio naaya</div>`;

        // 6. Bloc spécifique pour l'histoire personnalisée si présente
        const customStoryHtml = customStory?.childName ? `
            <div style="background-color: #fffce8; border: 2px solid #f6deae; border-radius: 16px; padding: 20px; margin: 24px 0; text-align: left;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                    <span style="font-size: 20px;">🌟</span>
                    <span style="font-size: 14px; font-weight: bold; color: #e94e16; text-transform: uppercase; letter-spacing: 0.5px;">Conte sur-mesure inclus</span>
                </div>
                <h3 style="margin: 0 0 6px 0; font-size: 18px; color: #1a281f;">
                    ${customStory.storyTitle || `L'aventure de ${customStory.childName}`}
                </h3>
                <p style="margin: 0 0 14px 0; font-size: 13px; color: #666;">
                    Monde culturel : <strong>${customStory.culture || "Voyage autour du monde"}</strong> &bull; Thème : <strong>${customStory.theme || "Découverte"}</strong>
                </p>
                ${customStory.storyText ? `
                    <div style="background: #ffffff; border-radius: 12px; padding: 14px; border-left: 3px solid #e94e16; font-size: 13px; color: #444; font-style: italic; line-height: 1.6;">
                        « ${customStory.storyText.slice(0, 320)}${customStory.storyText.length > 320 ? "..." : ""} »
                    </div>
                ` : ""}
                <p style="margin: 14px 0 0 0; font-size: 12px; line-height: 1.5; color: #1a281f;">
                    💡 <em>Cette histoire personnalisée sera intégrée dans votre conteuse naaya pour que ${customStory.childName} puisse l'écouter dès l'arrivée du colis !</em>
                </p>
            </div>
        ` : "";

        // 7. Modèle complet de l'e-mail (couleurs naaya : Terracotta, Crème, Vert sombre)
        const emailHtml = `
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>${emailSubject}</title>
            </head>
            <body style="margin: 0; padding: 0; background-color: #fffce8; font-family: 'Quicksand', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1a281f;">
                <div style="max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 24px; border: 1px solid #fae8c8; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.04);">
                    
                    <!-- En-tête de marque -->
                    <div style="background-color: #1a281f; padding: 32px 24px; text-align: center;">
                        <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px;">
                            NAAYA
                        </h1>
                        <p style="color: #f6deae; margin: 6px 0 0 0; font-size: 14px;">
                            La conteuse audio sans écran qui fait voyager les enfants
                        </p>
                    </div>

                    <!-- Contenu principal -->
                    <div style="padding: 32px 28px;">
                        
                        <div style="text-align: center; margin-bottom: 24px;">
                            <span style="display: inline-block; font-size: 40px; margin-bottom: 8px;">✨</span>
                            <h2 style="margin: 0; color: #e94e16; font-size: 22px; font-weight: 700;">
                                Merci pour votre commande !
                            </h2>
                            <p style="color: #555; font-size: 15px; margin: 8px 0 0 0; line-height: 1.6;">
                                Nous préparons votre colis avec le plus grand soin dans notre atelier.
                            </p>
                        </div>

                        <!-- Numéro de référence -->
                        <div style="background-color: #f9f9f6; border-radius: 12px; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; color: #666; display: flex; justify-content: space-between;">
                            <span>Référence de transaction :</span>
                            <strong style="color: #1a281f; font-family: monospace;">${sessionId.slice(0, 18)}...</strong>
                        </div>

                        ${customStoryHtml}

                        <!-- Détail des articles -->
                        <div style="margin-top: 24px;">
                            <h4 style="margin: 0 0 12px 0; color: #1a281f; font-size: 15px; text-transform: uppercase; letter-spacing: 0.5px;">
                                Récapitulatif de vos articles
                            </h4>
                            <div style="background-color: #ffffff; border: 1px solid #fae8c8; border-radius: 12px; padding: 8px 16px;">
                                ${itemsHtml}
                            </div>
                        </div>

                        <!-- Prochaines étapes rassurantes -->
                        <div style="margin-top: 28px; background-color: #fcfbf7; border-radius: 16px; padding: 20px; border: 1px solid #eee;">
                            <h4 style="margin: 0 0 10px 0; color: #1a281f; font-size: 15px;">
                                📦 Que se passe-t-il maintenant ?
                            </h4>
                            <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #555; line-height: 1.8;">
                                <li><strong>Préparation soignée :</strong> Votre conteuse est inspectée et assemblée sous 24 à 48 heures.</li>
                                <li><strong>Expédition sécurisée :</strong> Dès la remise au transporteur, vous recevrez un e-mail avec votre numéro de suivi en direct.</li>
                                <li><strong>Prête à l'écoute :</strong> Zéro écran, zéro onde, conçue avec des matériaux éco-responsables pour une utilisation autonome en toute sérénité.</li>
                            </ul>
                        </div>

                        <!-- Assistance client -->
                        <div style="margin-top: 30px; text-align: center; border-top: 1px solid #fae8c8; padding-top: 20px;">
                            <p style="margin: 0; font-size: 13px; color: #777;">
                                Une question ou une modification sur votre commande ?
                            </p>
                            <p style="margin: 6px 0 0 0; font-size: 14px; font-weight: bold; color: #e94e16;">
                                <a href="mailto:contact@my-naaya.com" style="color: #e94e16; text-decoration: none;">contact@my-naaya.com</a>
                            </p>
                        </div>

                    </div>

                    <!-- Pied de page e-mail -->
                    <div style="background-color: #f7f5ed; padding: 20px; text-align: center; font-size: 12px; color: #888;">
                        <p style="margin: 0 0 4px 0;">naaya &copy; ${new Date().getFullYear()} — Tous droits réservés.</p>
                        <p style="margin: 0;">L'éveil culturel et l'imaginaire des enfants, sans écran et sans onde.</p>
                    </div>

                </div>
            </body>
            </html>
        `;

        // 8. Envoi via Brevo SMTP API
        if (process.env.BREVO_API_KEY) {
            try {
                const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
                    method: "POST",
                    headers: {
                        "accept": "application/json",
                        "api-key": process.env.BREVO_API_KEY,
                        "content-type": "application/json",
                    },
                    body: JSON.stringify({
                        sender: { name: "naaya", email: "contact@my-naaya.com" },
                        to: [{ email: cleanEmail, name: customerName || undefined }],
                        subject: emailSubject,
                        htmlContent: emailHtml,
                    }),
                });

                if (!brevoRes.ok) {
                    const brevoErr = await brevoRes.json().catch(() => ({}));
                    console.error("[send-order-confirmation] Erreur réponse Brevo :", brevoErr);
                }
            } catch (emailErr) {
                console.error("[send-order-confirmation] Erreur lors de l'appel Brevo :", emailErr);
            }
        } else {
            console.info("[send-order-confirmation] Mode simulation : BREVO_API_KEY non configurée.");
        }

        // 9. Enregistrement dans Firestore pour l'historique et l'idempotence
        try {
            const db = getAdminFirestore();
            await db.collection("order_confirmations").doc(sessionId).set({
                sessionId,
                customerEmail: cleanEmail,
                customerName: customerName || null,
                amountTotal: amountTotal || null,
                hasCustomStory: !!customStory?.childName,
                childName: customStory?.childName || null,
                sentAt: new Date().toISOString(),
                itemCount: safeItems.reduce((acc, it) => acc + (it.quantity || 1), 0),
            });
        } catch (dbSaveErr) {
            console.warn("[send-order-confirmation] Enregistrement Firestore omis :", dbSaveErr);
        }

        return NextResponse.json({
            success: true,
            message: "E-mail de confirmation de commande envoyé avec succès.",
            sessionId,
        });

    } catch (error: any) {
        console.error("[send-order-confirmation] ❌ Erreur interne :", error);
        return NextResponse.json(
            { success: false, error: "Impossible d'envoyer l'e-mail de confirmation." },
            { status: 500 }
        );
    }
}
