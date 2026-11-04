import { NextResponse } from "next/server";
import { getAdminFirestore, verifyAdminRequest } from "@/lib/firebase-admin";

/**
 * Route API Administrateur : Réconciliation du lien de solde
 * 
 * Permet de réconcilier, verrouiller en ambigu ou débloquer une commande ayant subi
 * une interruption entre Brevo et Firestore, sans jamais réémettre d'e-mail vers le client.
 * 
 * Actions supportées :
 * 1. "confirm_sent" : Certifie l'e-mail accepté par Brevo (Message ID + horodatage certifié des logs),
 *    avec confirmation explicite obligatoire. Enregistre l'échéance stricte de 30 jours (brevoAcceptedAt + 30j)
 *    et bascule le statut en 'payment_requested'.
 * 2. "unlock_cancelled" : Débloque le verrou et replace la commande en 'pending' UNIQUEMENT si l'admin
 *    confirme explicitement sur la base des logs Brevo que l'e-mail n'a pas été accepté.
 * 3. "mark_ambiguous_time_unknown" : Si l'e-mail a été accepté mais que l'horodatage exact est introuvable,
 *    maintient la commande bloquée en 'ambiguous', sans inventer d'échéance ni renvoyer d'e-mail,
 *    et renvoie la procédure de récupération sûre.
 */
export async function POST(request: Request) {
    try {
        // 1. Authentification stricte de l'administrateur
        const adminToken = await verifyAdminRequest(request);

        const body = await request.json().catch(() => ({}));
        const {
            orderId,
            action,
            brevoMessageId,
            brevoAcceptedAt,
            confirmedFromBrevoLogs,
            confirmedNotAcceptedByBrevo,
            note,
        } = body;

        if (!orderId) {
            return NextResponse.json(
                { error: "Identifiant de commande (orderId) requis." },
                { status: 400 }
            );
        }

        const validActions = ["confirm_sent", "unlock_cancelled", "mark_ambiguous_time_unknown"];
        if (!action || !validActions.includes(action)) {
            return NextResponse.json(
                { error: `Action invalide. Les actions autorisées sont : ${validActions.join(", ")}.` },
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

        // Validation d'éligibilité : commande avec acompte requise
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

        const now = new Date();
        const nowIso = now.toISOString();
        const adminIdentifier = adminToken.email || adminToken.uid || "admin";

        // =========================================================================
        // ACTION 1 : Confirmer comme envoyé (Preuve Message ID + Horodatage Brevo)
        // =========================================================================
        if (action === "confirm_sent") {
            // Exigence 1 : Confirmation explicite de l'administrateur
            if (!confirmedFromBrevoLogs) {
                return NextResponse.json(
                    {
                        error: "Confirmation requise : vous devez certifier explicitement que le Message ID et l'horodatage d'acceptation proviennent de la vérification directe dans vos journaux Brevo.",
                        code: "BREVO_LOGS_CONFIRMATION_REQUIRED",
                    },
                    { status: 400 }
                );
            }

            const messageId =
                brevoMessageId ||
                orderData.balanceOperation?.brevoMessageId ||
                orderData.balanceNotificationMessageId;

            if (!messageId || typeof messageId !== "string" || !messageId.trim()) {
                return NextResponse.json(
                    {
                        error: "Un identifiant de message Brevo (messageId) est requis pour certifier la prise en charge par Brevo et réconcilier l'échéance.",
                        code: "MESSAGE_ID_REQUIRED",
                    },
                    { status: 400 }
                );
            }

            // RÈGLE CRITIQUE : Ne JAMAIS utiliser startedAt comme date d'envoi.
            // L'horodatage d'acceptation DOIT être vérifié dans les logs Brevo (brevoAcceptedAt).
            const rawAcceptedAt =
                brevoAcceptedAt ||
                orderData.balanceOperation?.brevoAcceptedAt;

            if (!rawAcceptedAt || typeof rawAcceptedAt !== "string" || !rawAcceptedAt.trim()) {
                return NextResponse.json(
                    {
                        error: "L'horodatage précis d'acceptation par Brevo (brevoAcceptedAt) est manquant. Si l'e-mail a été accepté mais que l'heure exacte est inconnue, utilisez l'action 'mark_ambiguous_time_unknown' pour bloquer la commande de façon sûre sans inventer d'échéance.",
                        code: "BREVO_ACCEPTED_AT_REQUIRED",
                        safeAlternative: "mark_ambiguous_time_unknown",
                    },
                    { status: 400 }
                );
            }

            const parsedAcceptedDate = new Date(rawAcceptedAt.trim());
            if (isNaN(parsedAcceptedDate.getTime())) {
                return NextResponse.json(
                    {
                        error: "L'horodatage d'acceptation Brevo (brevoAcceptedAt) est invalide. Veuillez fournir une date/heure valide.",
                    },
                    { status: 400 }
                );
            }

            // Vérification de cohérence temporelle : l'acceptation Brevo ne peut pas être dans le futur
            if (parsedAcceptedDate.getTime() > Date.now() + 60000) {
                return NextResponse.json(
                    {
                        error: "L'horodatage d'acceptation Brevo ne peut pas être situé dans le futur.",
                    },
                    { status: 400 }
                );
            }

            const acceptedAt = parsedAcceptedDate.toISOString();
            const deadlineDate = new Date(parsedAcceptedDate.getTime() + 30 * 24 * 60 * 60 * 1000);
            const deadline = deadlineDate.toISOString();

            const paymentUrl = orderData.balanceOperation?.paymentUrl || orderData.balancePaymentUrl || "";
            const balanceSessionId = orderData.balanceOperation?.balanceSessionId || orderData.balanceSessionId || "";
            const shippingFee = orderData.balanceOperation?.shippingFee ?? orderData.shippingFeeDue ?? 4.90;
            const totalBalance = orderData.balanceOperation?.totalBalance ?? orderData.totalBalanceDue ?? 44.89;
            const recipientEmail = orderData.customerEmail || orderData.customer_email || orderData.balanceOperation?.recipientEmail || "";

            const historyEntry = {
                sentAt: acceptedAt,
                deadline,
                paymentUrl,
                shippingFee,
                totalBalance,
                recipientEmail,
                sentBy: adminIdentifier,
                brevoMessageId: messageId.trim(),
                reconciled: true,
                reconciledNote: note || "Réconcilié manuellement par l'administrateur sur la base des logs Brevo certifiés",
            };

            const existingHistory = Array.isArray(orderData.balanceNotificationsHistory)
                ? orderData.balanceNotificationsHistory
                : [];

            await orderRef.set({
                balanceStatus: "payment_requested",
                balance_status: "payment_requested",
                balancePaymentUrl: paymentUrl,
                balanceSessionId,
                balanceNotificationSentAt: acceptedAt,
                balanceDueDeadline: deadline,
                balanceNotificationMessageId: messageId.trim(),
                shippingFeeDue: shippingFee,
                shipping_fee_due: shippingFee,
                totalBalanceDue: totalBalance,
                total_balance_due: totalBalance,
                balanceOperation: {
                    ...(orderData.balanceOperation || {}),
                    status: "completed",
                    brevoMessageId: messageId.trim(),
                    brevoAcceptedAt: acceptedAt,
                    reconciledAt: nowIso,
                    reconciledBy: adminIdentifier,
                },
                balanceNotificationsHistory: [...existingHistory, historyEntry],
                updatedAt: nowIso,
            }, { merge: true });

            return NextResponse.json({
                success: true,
                reconciled: true,
                orderId,
                balanceStatus: "payment_requested",
                deadline,
                sentAt: acceptedAt,
                brevoMessageId: messageId.trim(),
                note: historyEntry.reconciledNote,
            });
        }

        // =========================================================================
        // ACTION 2 : Débloquer le verrou (UNIQUEMENT si prouvé NON accepté par Brevo)
        // =========================================================================
        if (action === "unlock_cancelled") {
            // Exigence 2 : Confirmation obligatoire que l'e-mail n'a pas été accepté
            if (!confirmedNotAcceptedByBrevo) {
                return NextResponse.json(
                    {
                        error: "Confirmation requise : le déblocage et l'autorisation de renvoi ne sont autorisés que si vous certifiez explicitement, sur la base de vos journaux Brevo, que l'e-mail n'a pas été accepté par le service.",
                        code: "BREVO_NOT_ACCEPTED_CONFIRMATION_REQUIRED",
                    },
                    { status: 400 }
                );
            }

            await orderRef.set({
                balanceStatus: "pending",
                balance_status: "pending",
                balanceOperation: {
                    ...(orderData.balanceOperation || {}),
                    status: "abandoned",
                    brevoVerifiedNotAccepted: true,
                    abandonedAt: nowIso,
                    abandonedBy: adminIdentifier,
                    abandonNote: note || "Verrou libéré après confirmation explicite d'absence d'acceptation dans les journaux Brevo",
                },
                updatedAt: nowIso,
            }, { merge: true });

            return NextResponse.json({
                success: true,
                unlocked: true,
                orderId,
                balanceStatus: "pending",
                note: note || "Verrou libéré avec succès après confirmation de non-acceptation.",
            });
        }

        // =========================================================================
        // ACTION 3 : E-mail accepté mais heure exacte inconnue (Blocage ambigu sûr)
        // =========================================================================
        if (action === "mark_ambiguous_time_unknown") {
            const messageId =
                brevoMessageId ||
                orderData.balanceOperation?.brevoMessageId ||
                orderData.balanceNotificationMessageId;

            if (!messageId || typeof messageId !== "string" || !messageId.trim()) {
                return NextResponse.json(
                    {
                        error: "Un identifiant de message Brevo (messageId) est requis pour attester de l'acceptation de l'e-mail.",
                        code: "MESSAGE_ID_REQUIRED",
                    },
                    { status: 400 }
                );
            }

            // Consignation de l'état ambigu : AUCUNE date inventée, AUCUNE échéance inventée
            await orderRef.set({
                balanceStatus: "ambiguous",
                balance_status: "ambiguous",
                balanceNotificationMessageId: messageId.trim(),
                balanceOperation: {
                    ...(orderData.balanceOperation || {}),
                    status: "accepted_time_uncertain",
                    brevoMessageId: messageId.trim(),
                    timeUnknownReportedAt: nowIso,
                    timeUnknownReportedBy: adminIdentifier,
                    note: note || "E-mail accepté par Brevo mais horodatage exact d'acceptation introuvable dans les journaux",
                },
                updatedAt: nowIso,
            }, { merge: true });

            return NextResponse.json({
                success: true,
                orderId,
                balanceStatus: "ambiguous",
                brevoMessageId: messageId.trim(),
                message: "La commande est verrouillée en état ambigu sans échéance inventée pour empêcher tout envoi doublon.",
                recoveryProcedure: [
                    "1. Contactez le support technique Brevo avec l'adresse du destinataire et le Message ID pour obtenir l'horodatage exact de prise en charge.",
                    "2. Une fois l'horodatage certifié obtenu, revenez sur cette commande et exécutez la réconciliation 'confirm_sent' avec cet horodatage pour initialiser les 30 jours.",
                    "3. Si l'horodatage ne peut définitivement pas être obtenu, contactez directement le client par canal administratif sécurisé sans utiliser le bouton d'envoi automatique."
                ],
            });
        }

        return NextResponse.json({ error: "Action non gérée." }, { status: 400 });

    } catch (error: any) {
        console.error("[reconcile-balance-link] Erreur:", error);
        const status = error.message?.includes("privilèges administrateur")
            ? 403
            : (error.message?.includes("Jeton") ? 401 : 500);
        return NextResponse.json({ error: error.message }, { status });
    }
}
