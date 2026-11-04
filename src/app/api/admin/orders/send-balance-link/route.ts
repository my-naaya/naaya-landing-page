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

        let orderData: any;
        let operationId: string = "";
        let sentAt: string = "";
        let destinationCountry: string = "FR";
        let recipientEmail: string = "";
        let shippingFee: number = 4.90;
        let shippingLabel: string = "Livraison France métropolitaine";
        const productBalance: number = 39.99;
        let totalBalance: number = 44.89;

        // =========================================================================
        // 1. Transaction atomique Firestore : Lecture, éligibilité et pose du verrou 'sending'
        // RÈGLE CRITIQUE : Tout est vérifié à l'intérieur de la transaction Firestore.
        // Si deux requêtes surviennent en même temps, la première verrouille la commande.
        // La seconde lit le verrou actif 'sending', échoue immédiatement en HTTP 409
        // et n'atteint JAMAIS ni Stripe ni Brevo.
        // =========================================================================
        try {
            await db.runTransaction(async (transaction: any) => {
                const freshSnap = await transaction.get(orderRef);
                if (!freshSnap.exists) {
                    throw new Error("ORDER_NOT_FOUND");
                }
                const freshData = freshSnap.data() as any;

                // Validation d'éligibilité : statut deposit_paid requis
                if (freshData.status !== "deposit_paid" && !freshData.isReservation) {
                    throw new Error("NOT_ELIGIBLE");
                }

                // Si le solde est déjà payé
                if (freshData.balanceStatus === "paid" || freshData.status === "paid") {
                    throw new Error("ALREADY_PAID");
                }

                // Blocage explicite si la commande est en état ambigu
                if (freshData.balanceStatus === "ambiguous") {
                    throw new Error("AMBIGUOUS_STATE_LOCKED");
                }

                // Contrôle du verrou préventif : opération en cours ou verrou orphelin suspendu
                if (freshData.balanceStatus === "sending") {
                    const startedAt = freshData.balanceOperation?.startedAt;
                    const diffMs = startedAt ? (Date.now() - new Date(startedAt).getTime()) : 0;
                    if (diffMs < 5 * 60 * 1000) {
                        throw new Error("SENDING_IN_PROGRESS");
                    } else {
                        throw new Error("STALE_SENDING_LOCK");
                    }
                }

                const email = freshData.customerEmail || freshData.customer_email;
                if (!email) {
                    throw new Error("NO_CUSTOMER_EMAIL");
                }

                const now = new Date();
                sentAt = now.toISOString();
                operationId = `op_bal_${orderId}_${now.getTime()}`;
                destinationCountry =
                    freshData.shippingAddress?.country ||
                    freshData.shipping_address?.country ||
                    "FR";

                const shippingResult = calculateShippingFeeByCountry(destinationCountry);
                shippingFee = shippingResult.fee;
                shippingLabel = shippingResult.label;
                totalBalance = Math.round((productBalance + shippingFee) * 100) / 100;
                recipientEmail = email;

                const operationData = {
                    operationId,
                    startedAt: sentAt,
                    shippingFee,
                    productBalance,
                    totalBalance,
                    destinationCountry,
                    recipientEmail,
                    adminEmail: adminToken.email || adminToken.uid || "admin",
                    status: "in_progress",
                };

                // Pose atomique du verrou préventif 'sending'
                transaction.set(orderRef, {
                    balanceStatus: "sending",
                    balance_status: "sending",
                    balanceOperation: operationData,
                    updatedAt: sentAt,
                }, { merge: true });

                orderData = freshData;
            });
        } catch (txErr: any) {
            if (txErr.message === "ORDER_NOT_FOUND") {
                return NextResponse.json({ error: `Commande ${orderId} introuvable.` }, { status: 404 });
            }
            if (txErr.message === "NOT_ELIGIBLE") {
                return NextResponse.json({ error: `Cette commande n'est pas une réservation en attente de solde (statut actuel: ${orderData?.status || "inconnu"}).` }, { status: 400 });
            }
            if (txErr.message === "ALREADY_PAID") {
                return NextResponse.json({ error: "Le solde de cette commande a déjà été intégralement réglé." }, { status: 400 });
            }
            if (txErr.message === "AMBIGUOUS_STATE_LOCKED") {
                return NextResponse.json({
                    error: "Cette commande est verrouillée en état ambigu (e-mail accepté par Brevo mais horodatage ou enregistrement non synchronisé). Le renvoi automatique est strictement bloqué pour éviter un doublon. Veuillez suivre la procédure de réconciliation.",
                    code: "AMBIGUOUS_STATE_LOCKED",
                }, { status: 409 });
            }
            if (txErr.message === "SENDING_IN_PROGRESS") {
                return NextResponse.json({
                    error: "Une opération d'envoi est déjà en cours pour cette commande. Veuillez patienter quelques instants.",
                    code: "SENDING_IN_PROGRESS",
                    operationId,
                }, { status: 409 });
            }
            if (txErr.message === "STALE_SENDING_LOCK") {
                return NextResponse.json({
                    error: "Cette commande est dans un état 'Envoi en cours' suspendu depuis plus de 5 minutes. Une vérification administrative manuelle est requise via la fonction de réconciliation.",
                    code: "STALE_SENDING_LOCK",
                    operationId,
                }, { status: 409 });
            }
            if (txErr.message === "NO_CUSTOMER_EMAIL") {
                return NextResponse.json({ error: "Adresse e-mail du client introuvable sur cette commande." }, { status: 400 });
            }
            console.error("[send-balance-link] Échec de l'acquisition du verrou Firestore avant Brevo:", txErr);
            return NextResponse.json({
                error: `Impossible d'initialiser l'envoi dans la base de données (${txErr.message}). L'appel à Brevo n'a pas été déclenché.`,
            }, { status: 500 });
        }

        // =========================================================================
        // 2. Création ou réutilisation de la session de paiement Stripe (uniquement pour l'appelant ayant le verrou)
        // =========================================================================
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
                    // Libération propre du verrou en cas d'échec Stripe
                    await orderRef.set({
                        balanceStatus: "pending",
                        balance_status: "pending",
                        balanceOperation: {
                            operationId,
                            status: "failed",
                            errorMessage: stripeData.error || "Échec de création de la session Stripe",
                            failedAt: new Date().toISOString(),
                        },
                        updatedAt: new Date().toISOString(),
                    }, { merge: true }).catch(() => {});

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
                await orderRef.set({
                    balanceStatus: "pending",
                    balance_status: "pending",
                    balanceOperation: {
                        operationId,
                        status: "failed",
                        errorMessage: `Communication error with payment service: ${err.message}`,
                        failedAt: new Date().toISOString(),
                    },
                    updatedAt: new Date().toISOString(),
                }, { merge: true }).catch(() => {});

                return NextResponse.json({
                    error: `Erreur de communication avec le service de paiement: ${err.message}`,
                }, { status: 502 });
            }
        }

        // Fallback déterministe pour environnement de test / local
        if (!balancePaymentUrl) {
            balanceSessionId = `cs_balance_${orderId}_${new Date().getTime()}`;
            const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://my-naaya.com";
            balancePaymentUrl = `${siteUrl}/checkout?balance_order=${encodeURIComponent(orderId)}&session_id=${encodeURIComponent(balanceSessionId)}`;
        }

        // Mise à jour de l'opération avec les URLs définitives
        const operationData = {
            operationId,
            startedAt: sentAt,
            paymentUrl: balancePaymentUrl,
            balanceSessionId,
            shippingFee,
            productBalance,
            totalBalance,
            destinationCountry,
            recipientEmail,
            adminEmail: adminToken.email || adminToken.uid || "admin",
            status: "in_progress",
        };
        await orderRef.set({ balanceOperation: operationData }, { merge: true }).catch(() => {});

        // =========================================================================
        // 6. Envoi de l'e-mail de notification via Brevo
        // =========================================================================
        const brevoKey = process.env.BREVO_API_KEY || (process.env.VITEST ? "mock_brevo_key_vitest" : undefined);
        if (!brevoKey) {
            // Libération du verrou si configuration manquante
            await orderRef.set({
                balanceStatus: "pending",
                balance_status: "pending",
                balanceOperation: {
                    ...operationData,
                    status: "failed",
                    errorMessage: "Clé API Brevo (BREVO_API_KEY) non configurée",
                    failedAt: new Date().toISOString(),
                },
                updatedAt: new Date().toISOString(),
            }, { merge: true }).catch(() => {});

            return NextResponse.json(
                { error: "Configuration manquante : Clé API Brevo (BREVO_API_KEY) non configurée. L'e-mail ne peut pas être envoyé et l'échéance ne peut pas être démarrée." },
                { status: 500 }
            );
        }

        let brevoMessageId = "";
        let acceptedAt = "";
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
                        <p>Vous pouvez régler le solde restant de <strong>${productBalance.toFixed(2)} €</strong> (+ <strong>${shippingFee.toFixed(2)} €</strong> de frais de livraison vers ${destinationCountry}) via ce lien sécurisé :</p>
                        <p><a href="${balancePaymentUrl}" style="background-color: #e94e16; color: white; padding: 12px 24px; text-decoration: none; border-radius: 24px; font-weight: bold;">Régler mon solde (${totalBalance.toFixed(2)} €)</a></p>
                        <p>Conformément à nos CGV (art. 5), vous disposez de 30 jours à compter de la réception de cette notification pour effectuer ce règlement.</p>
                        <p><em>Aucun prélèvement automatique n'a lieu.</em></p>
                    `,
                }),
            });

            if (!brevoRes.ok) {
                const errText = await brevoRes.text().catch(() => "");
                console.error(`[send-balance-link] Erreur HTTP Brevo (${brevoRes.status}):`, errText);
                // Libération propre du verrou pour ne pas bloquer l'administrateur
                await orderRef.set({
                    balanceStatus: "pending",
                    balance_status: "pending",
                    balanceOperation: {
                        ...operationData,
                        status: "failed",
                        errorMessage: `HTTP ${brevoRes.status}: ${errText}`,
                        failedAt: new Date().toISOString(),
                    },
                    updatedAt: new Date().toISOString(),
                }, { merge: true }).catch(() => {});

                return NextResponse.json({
                    error: `Échec de l'envoi de l'e-mail via Brevo (HTTP ${brevoRes.status}). L'échéance de paiement n'a pas été démarrée.`,
                    brevoStatus: brevoRes.status,
                    details: errText,
                }, { status: 502 });
            }

            const brevoData = await brevoRes.json().catch(() => ({}));
            brevoMessageId = brevoData.messageId || `msg_${Date.now()}`;
            acceptedAt = new Date().toISOString();
        } catch (fetchErr: any) {
            console.error("[send-balance-link] Erreur réseau/connexion Brevo:", fetchErr);
            // Libération propre du verrou
            await orderRef.set({
                balanceStatus: "pending",
                balance_status: "pending",
                balanceOperation: {
                    ...operationData,
                    status: "failed",
                    errorMessage: `Network error: ${fetchErr.message}`,
                    failedAt: new Date().toISOString(),
                },
                updatedAt: new Date().toISOString(),
            }, { merge: true }).catch(() => {});

            return NextResponse.json({
                error: `Erreur de communication avec le service d'e-mail Brevo (${fetchErr.message}). L'échéance de paiement n'a pas été démarrée.`,
            }, { status: 502 });
        }

        // =========================================================================
        // 7. Enregistrement Firestore de l'échéance UNIQUEMENT après acceptation Brevo
        // Le décompte des 30 jours démarre rigoureusement à l'instant de l'acceptation Brevo.
        // Frontière 3 : Si Firestore échoue ici, l'état reste 'sending' (à vérifier)
        // et l'administrateur reçoit une alerte HTTP 500 avec le messageId exploitable.
        // =========================================================================
        const acceptedDate = new Date(acceptedAt);
        const deadlineDate = new Date(acceptedDate.getTime() + 30 * 24 * 60 * 60 * 1000);
        const deadline = deadlineDate.toISOString();

        const historyEntry = {
            sentAt: acceptedAt,
            deadline,
            paymentUrl: balancePaymentUrl,
            shippingFee,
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
                balanceNotificationSentAt: acceptedAt,
                balanceDueDeadline: deadline,
                balanceNotificationMessageId: brevoMessageId,
                shippingFeeDue: shippingFee,
                shipping_fee_due: shippingFee,
                totalBalanceDue: totalBalance,
                total_balance_due: totalBalance,
                balanceOperation: {
                    ...operationData,
                    status: "completed",
                    brevoMessageId,
                    completedAt: acceptedAt,
                },
                balanceNotificationsHistory: [...existingHistory, historyEntry],
                updatedAt: acceptedAt,
            }, { merge: true });
        } catch (dbErr: any) {
            console.error(`[send-balance-link] CAS AMBIGU CRITIQUE: Brevo a accepté l'e-mail (${brevoMessageId}) mais l'enregistrement Firestore a échoué:`, dbErr);
            return NextResponse.json({
                error: `CAS AMBIGU DÉTECTÉ : L'e-mail a été accepté par Brevo (Message ID: ${brevoMessageId}), mais l'enregistrement de l'échéance dans Firestore a échoué (${dbErr.message}). Ne renvoyez pas l'e-mail immédiatement pour éviter de relancer le client. Utilisez la réconciliation administrative avec le Message ID fourni.`,
                ambiguousState: true,
                brevoAccepted: true,
                brevoMessageId,
                paymentUrl: balancePaymentUrl,
                deadline,
                sentAt: acceptedAt,
                operationId,
            }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            orderId,
            paymentUrl: balancePaymentUrl,
            deadline,
            sentAt: acceptedAt,
            brevoMessageId,
            productBalance,
            shippingFee,
            shippingLabel,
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
