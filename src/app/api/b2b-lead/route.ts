// =============================================
// Route API : /api/b2b-lead
// =============================================
// Réception et traitement des demandes de devis
// pour les structures professionnelles & collectivités
// (Crèches, Écoles, Médiathèques, Espaces santé, etc.).
//
// Sécurités intégrées :
// - Rate Limiting par adresse IP (5 requêtes / 15 min)
// - Honeypot anti-spam
// - Validation stricte des données et format email
// - Enregistrement Firestore (collection b2b_leads)
// - Notification email à l'équipe via Brevo SMTP
// =============================================

import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

// ── Rate Limiter en mémoire ──
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 5; // 5 demandes max par 15 min

function isRateLimited(ip: string): boolean {
    const now = Date.now();
    const timestamps = rateLimitMap.get(ip) || [];
    const recentTimestamps = timestamps.filter(t => now - t < RATE_LIMIT_WINDOW_MS);

    if (recentTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
        return true;
    }

    recentTimestamps.push(now);
    rateLimitMap.set(ip, recentTimestamps);
    return false;
}

export async function POST(req: NextRequest) {
    try {
        // 1. Identification de l'adresse IP
        const forwardedFor = req.headers.get("x-forwarded-for");
        const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

        // 2. Vérification Anti-Abus (Rate Limit)
        if (isRateLimited(ip)) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Trop de demandes envoyées en peu de temps. Veuillez patienter quelques minutes.",
                },
                { status: 429 }
            );
        }

        // 3. Extraction et validation du corps de requête
        const body = await req.json().catch(() => ({}));
        const {
            structureType,
            structureName,
            contactName,
            email,
            phone,
            postalCode,
            city,
            quantityRange,
            message,
            honeypot,
        } = body;

        // Piège à robot (Honeypot)
        if (honeypot && String(honeypot).trim().length > 0) {
            console.warn(`[b2b-lead] Honeypot déclenché depuis l'IP ${ip}`);
            return NextResponse.json({ success: true, message: "Demande reçue." });
        }

        // Vérification des champs obligatoires
        if (!structureType || !structureName || !contactName || !email || !phone || !quantityRange) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Veuillez renseigner tous les champs obligatoires (type, nom structure, contact, email, téléphone, volume).",
                },
                { status: 400 }
            );
        }

        // Format d'email valide
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(String(email).trim())) {
            return NextResponse.json(
                { success: false, error: "Veuillez fournir une adresse email professionnelle valide." },
                { status: 400 }
            );
        }

        const cleanedEmail = String(email).trim().toLowerCase();
        const cleanedData = {
            structureType: String(structureType).trim(),
            structureName: String(structureName).trim(),
            contactName: String(contactName).trim(),
            email: cleanedEmail,
            phone: String(phone).trim(),
            postalCode: postalCode ? String(postalCode).trim() : "",
            city: city ? String(city).trim() : "",
            quantityRange: String(quantityRange).trim(),
            message: message ? String(message).trim() : "",
            status: "nouveau",
            createdAt: new Date().toISOString(),
            ip,
        };

        // 4. Enregistrement dans Firestore (collection b2b_leads)
        let leadId = `lead_${Date.now()}`;
        try {
            const db = getAdminFirestore();
            const docRef = await db.collection("b2b_leads").add(cleanedData);
            leadId = docRef.id;
        } catch (dbErr) {
            console.error("[b2b-lead] ⚠️ Erreur enregistrement Firestore :", dbErr);
            // On continue pour tenter d'envoyer l'email de notification
        }

        // 5. Notification Email à l'équipe Naaya via Brevo API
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
                        sender: { name: "naaya Collectivités", email: "contact@my-naaya.com" },
                        to: [{ email: "contact@my-naaya.com", name: "Équipe naaya B2B" }],
                        replyTo: { email: cleanedEmail, name: cleanedData.contactName },
                        subject: `🏛️ [Devis B2B] ${cleanedData.structureName} (${cleanedData.quantityRange} boîtes)`,
                        htmlContent: `
                            <div style="font-family: sans-serif; color: #3c3c3b; padding: 24px; max-width: 600px; margin: auto; border: 1px solid #d9d9d9; border-radius: 16px;">
                                <h2 style="color: #e96652; margin-top: 0;">Nouvelle demande de devis Collectivités</h2>
                                <p><strong>Structure :</strong> ${cleanedData.structureName} (${cleanedData.structureType})</p>
                                <p><strong>Contact :</strong> ${cleanedData.contactName}</p>
                                <p><strong>Email :</strong> <a href="mailto:${cleanedData.email}">${cleanedData.email}</a></p>
                                <p><strong>Téléphone :</strong> ${cleanedData.phone}</p>
                                <p><strong>Localisation :</strong> ${cleanedData.postalCode} ${cleanedData.city}</p>
                                <p><strong>Volume estimé :</strong> <span style="background-color: #fbe09f; padding: 3px 8px; border-radius: 6px; font-weight: bold;">${cleanedData.quantityRange} conteuses</span></p>
                                <hr style="border: 0; border-top: 1px solid #d9d9d9; margin: 20px 0;" />
                                <p><strong>Besoin spécifique :</strong></p>
                                <p style="white-space: pre-wrap; background: #fffce8; padding: 14px; border-radius: 8px;">${cleanedData.message || "Aucun message complémentaire."}</p>
                                <p style="font-size: 12px; color: #6f6f6e; margin-top: 24px;">ID Prospect : ${leadId}</p>
                            </div>
                        `,
                    }),
                });
            } catch (emailErr) {
                console.error("[b2b-lead] Erreur Brevo notification :", emailErr);
            }
        }

        return NextResponse.json({
            success: true,
            leadId,
            message: "Votre demande de devis a été transmise avec succès. Notre équipe vous répond sous 24h ouvrées.",
        });

    } catch (error: any) {
        console.error("[b2b-lead] ❌ Erreur interne serveur :", error);
        return NextResponse.json(
            { success: false, error: "Une erreur est survenue lors de l'envoi de votre demande. Veuillez réessayer." },
            { status: 500 }
        );
    }
}
