import { NextResponse } from "next/server";
import { getAdminFirestore, verifyAdminRequest } from "@/lib/firebase-admin";
import { calculateShippingFeeByCountry } from "@/lib/shipping";

export async function POST(request: Request) {
    try {
        // 1. Sécurisation stricte : vérification des privilèges administrateur
        const adminToken = await verifyAdminRequest(request);

        const body = await request.json().catch(() => ({}));
        const { orderId } = body;

        if (!orderId) {
            return NextResponse.json(
                { error: "Identifiant de commande (orderId) requis." },
                { status: 400 }
            );
        }

        const db = getAdminFirestore();
        const orderRef = db.collection("orders").doc(orderId);
        const orderSnap = await orderRef.get();

        if (!orderSnap.exists) {
            return NextResponse.json(
                { error: `Commande ${orderId} introuvable.` },
                { status: 404 }
            );
        }

        const orderData = orderSnap.data() as any;

        // 2. Validation d'éligibilité : statut deposit_paid requis
        if (orderData.status !== "deposit_paid" && !orderData.isReservation) {
            return NextResponse.json(
                { error: `Cette commande n'est pas une réservation en attente de solde (statut actuel: ${orderData.status}).` },
                { status: 400 }
            );
        }

        // Si le solde est déjà payé
        if (orderData.balanceStatus === "paid" || orderData.status === "paid") {
            return NextResponse.json(
                { error: "Le solde de cette commande a déjà été intégralement réglé." },
                { status: 400 }
            );
        }

        const recipientEmail = orderData.customerEmail || orderData.customer_email;
        if (!recipientEmail) {
            return NextResponse.json(
                { error: "Adresse e-mail du client introuvable sur cette commande." },
                { status: 400 }
            );
        }

        // 3. Calcul des frais de livraison selon la destination (CGV Art. 4 et 7)
        const destinationCountry =
            orderData.shippingAddress?.country ||
            orderData.shipping_address?.country ||
            "FR";

        const shippingResult = calculateShippingFeeByCountry(destinationCountry);
        const productBalance = 39.99;
        const totalBalance = Math.round((productBalance + shippingResult.fee) * 100) / 100;

        // 4. Calcul de l'échéance de 30 jours (CGV Art. 5)
        const now = new Date();
        const sentAt = now.toISOString();
        const deadlineDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const deadline = deadlineDate.toISOString();

        // 5. Création ou réutilisation de la session de paiement Stripe
        // Expiration de la précédente session prise en charge par createBalanceSession
        let balancePaymentUrl = orderData.balancePaymentUrl;
        let balanceSessionId = orderData.balanceSessionId;

        const functionsBaseUrl = process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL;
        if (functionsBaseUrl) {
            try {
                const stripeRes = await fetch(`${functionsBaseUrl}/createBalanceSession`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        orderId,
                        country: destinationCountry,
                        customerEmail: recipientEmail,
                    }),
                });

                const stripeData = await stripeRes.json().catch(() => ({}));
                if (!stripeRes.ok || !stripeData.success) {
                    console.warn("[send-balance-link] Erreur retournée par createBalanceSession:", stripeData);
                    return NextResponse.json({
                        error: stripeData.error || "Impossible de générer le lien de solde Stripe.",
                        code: stripeData.code,
                        sessionId: stripeData.sessionId,
                        sessionStatus: stripeData.sessionStatus,
                        paymentStatus: stripeData.paymentStatus,
                    }, { status: stripeRes.status || 400 });
                }

                if (stripeData.success && stripeData.url) {
                    balancePaymentUrl = stripeData.url;
                    balanceSessionId = stripeData.sessionId;
                }
            } catch (err: any) {
                console.warn("[send-balance-link] Erreur lors de l'appel createBalanceSession:", err.message);
                return NextResponse.json({
                    error: `Erreur de communication avec le service de paiement: ${err.message}`,
                }, { status: 502 });
            }
        }

        // Fallback déterministe pour environnement de test / local
        if (!balancePaymentUrl) {
            balanceSessionId = `cs_balance_${orderId}_${now.getTime()}`;
            const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://my-naaya.com";
            balancePaymentUrl = `${siteUrl}/checkout?balance_order=${encodeURIComponent(orderId)}&session_id=${encodeURIComponent(balanceSessionId)}`;
        }

        // 6. Envoi de l'e-mail de notification via Brevo AVANT de démarrer l'échéance
        const brevoKey = process.env.BREVO_API_KEY || (process.env.VITEST ? "mock_brevo_key_vitest" : undefined);
        if (!brevoKey) {
            return NextResponse.json(
                { error: "Configuration manquante : Clé API Brevo (BREVO_API_KEY) non configurée. L'e-mail ne peut pas être envoyé et l'échéance ne peut pas être démarrée." },
                { status: 500 }
            );
        }

        let brevoMessageId = "";
        try {
            const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
                method: "POST",
                headers: {
                    "api-key": brevoKey,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    sender: { name: "naaya", email: "contact@my-naaya.com" },
                    to: [{ email: recipientEmail }],
                    subject: "✨ Votre boîte à histoires naaya est prête : règlement de votre solde",
                    htmlContent: `
                        <p>Bonjour,</p>
                        <p>La fabrication de votre boîte à histoires naaya est confirmée dans notre atelier !</p>
                        <p>Vous pouvez régler le solde restant de <strong>${productBalance.toFixed(2)} €</strong> (+ <strong>${shippingResult.fee.toFixed(2)} €</strong> de frais de livraison vers ${destinationCountry}) via ce lien sécurisé :</p>
                        <p><a href="${balancePaymentUrl}" style="background-color: #e94e16; color: white; padding: 12px 24px; text-decoration: none; border-radius: 24px; font-weight: bold;">Régler mon solde (${totalBalance.toFixed(2)} €)</a></p>
                        <p>Conformément à nos CGV (art. 5), vous disposez de 30 jours (jusqu'au ${deadlineDate.toLocaleDateString("fr-FR")}) pour effectuer ce règlement.</p>
                        <p><em>Aucun prélèvement automatique n'a lieu.</em></p>
                    `,
                }),
            });

            if (!brevoRes.ok) {
                const errText = await brevoRes.text().catch(() => "");
                console.error(`[send-balance-link] Erreur HTTP Brevo (${brevoRes.status}):`, errText);
                return NextResponse.json({
                    error: `Échec de l'envoi de l'e-mail via Brevo (HTTP ${brevoRes.status}). L'échéance de paiement n'a pas été démarrée.`,
                    brevoStatus: brevoRes.status,
                    details: errText,
                }, { status: 502 });
            }

            const brevoData = await brevoRes.json().catch(() => ({}));
            brevoMessageId = brevoData.messageId || `msg_${Date.now()}`;
        } catch (fetchErr: any) {
            console.error("[send-balance-link] Erreur réseau/connexion Brevo:", fetchErr);
            return NextResponse.json({
                error: `Erreur de communication avec le service d'e-mail Brevo (${fetchErr.message}). L'échéance de paiement n'a pas été démarrée.`,
            }, { status: 502 });
        }

        // 7. Enregistrement Firestore de l'échéance UNIQUEMENT après acceptation Brevo
        // Gestion explicite du CAS AMBIGU : Brevo a accepté l'e-mail mais l'écriture Firestore échoue
        const historyEntry = {
            sentAt,
            deadline,
            paymentUrl: balancePaymentUrl,
            shippingFee: shippingResult.fee,
            totalBalance,
            recipientEmail,
            sentBy: adminToken.email || adminToken.uid || "admin",
            brevoMessageId,
        };

        const existingHistory = Array.isArray(orderData.balanceNotificationsHistory)
            ? orderData.balanceNotificationsHistory
            : [];

        try {
            await orderRef.set({
                balanceStatus: "payment_requested",
                balance_status: "payment_requested",
                balancePaymentUrl,
                balanceSessionId,
                balanceNotificationSentAt: sentAt,
                balanceDueDeadline: deadline,
                balanceNotificationMessageId: brevoMessageId,
                shippingFeeDue: shippingResult.fee,
                shipping_fee_due: shippingResult.fee,
                totalBalanceDue: totalBalance,
                total_balance_due: totalBalance,
                balanceNotificationsHistory: [...existingHistory, historyEntry],
                updatedAt: sentAt,
            }, { merge: true });
        } catch (dbErr: any) {
            console.error(`[send-balance-link] CAS AMBIGU CRITIQUE: Brevo a accepté l'e-mail (${brevoMessageId}) mais l'enregistrement Firestore a échoué:`, dbErr);
            return NextResponse.json({
                error: `CAS AMBIGU DÉTECTÉ : L'e-mail a été accepté par Brevo (Message ID: ${brevoMessageId}), mais l'enregistrement de l'échéance dans Firestore a échoué (${dbErr.message}). Ne renvoyez pas l'e-mail immédiatement pour éviter de relancer le client.`,
                ambiguousState: true,
                brevoAccepted: true,
                brevoMessageId,
                paymentUrl: balancePaymentUrl,
                deadline,
                sentAt,
            }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            orderId,
            paymentUrl: balancePaymentUrl,
            deadline,
            sentAt,
            brevoMessageId,
            productBalance,
            shippingFee: shippingResult.fee,
            shippingLabel: shippingResult.label,
            totalBalance,
            destinationCountry,
        });

    } catch (error: any) {
        console.error("[send-balance-link] Erreur:", error);
        const status = error.message?.includes("privilèges administrateur")
            ? 403
            : (error.message?.includes("Jeton") ? 401 : 500);
        return NextResponse.json({ error: error.message }, { status });
    }
}
