import { NextResponse } from "next/server";
import { getAdminFirestore, verifyAdminRequest } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

/**
 * Vérification côté serveur d'une session Stripe Checkout et de son PaymentIntent
 * à partir d'un identifiant fiable (cs_...).
 */
export async function verifyStripeSessionOnServer(sessionId: string): Promise<{
    valid: boolean;
    sessionId: string;
    amountTotal: number;
    currency: string;
    status: string;
    paymentStatus: string;
    paymentIntentId: string | null;
    paymentIntentStatus: string | null;
    error?: string;
}> {
    // 1. Validation de l'identifiant fiable
    if (!sessionId || typeof sessionId !== "string" || !sessionId.startsWith("cs_")) {
        return {
            valid: false,
            sessionId,
            amountTotal: 0,
            currency: "",
            status: "",
            paymentStatus: "",
            paymentIntentId: null,
            paymentIntentStatus: null,
            error: "Identifiant de session Stripe invalide (doit débuter par 'cs_').",
        };
    }

    try {
        const stripeKey = process.env.STRIPE_SECRET_KEY;
        const functionsBaseUrl = process.env.NEXT_PUBLIC_FUNCTIONS_BASE_URL;

        let sessionData: any = null;

        // Option A : Appel direct de l'API Stripe si STRIPE_SECRET_KEY est configurée
        if (stripeKey) {
            const stripeRes = await fetch(
                `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=payment_intent`,
                {
                    headers: {
                        Authorization: `Bearer ${stripeKey}`,
                    },
                }
            );

            if (!stripeRes.ok) {
                const errBody = await stripeRes.json().catch(() => ({}));
                return {
                    valid: false,
                    sessionId,
                    amountTotal: 0,
                    currency: "",
                    status: "",
                    paymentStatus: "",
                    paymentIntentId: null,
                    paymentIntentStatus: null,
                    error: errBody.error?.message || "Session Stripe introuvable auprès de l'API Stripe.",
                };
            }

            sessionData = await stripeRes.json();
        } else if (functionsBaseUrl) {
            // Option B : Appel de la Cloud Function getCheckoutSession
            const cfRes = await fetch(`${functionsBaseUrl}/getCheckoutSession`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId }),
            });

            if (!cfRes.ok) {
                return {
                    valid: false,
                    sessionId,
                    amountTotal: 0,
                    currency: "",
                    status: "",
                    paymentStatus: "",
                    paymentIntentId: null,
                    paymentIntentStatus: null,
                    error: "Impossible de vérifier la session auprès de Cloud Functions.",
                };
            }

            const cfData = await cfRes.json();
            if (!cfData.success || !cfData.session) {
                return {
                    valid: false,
                    sessionId,
                    amountTotal: 0,
                    currency: "",
                    status: "",
                    paymentStatus: "",
                    paymentIntentId: null,
                    paymentIntentStatus: null,
                    error: cfData.error || "Session non reconnue par Cloud Functions.",
                };
            }

            sessionData = cfData.session;
        } else {
            // Option C : En environnement de test / isolation
            const testRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`).catch(() => null);
            if (testRes && testRes.ok) {
                sessionData = await testRes.json();
            }
        }

        if (!sessionData) {
            return {
                valid: false,
                sessionId,
                amountTotal: 0,
                currency: "",
                status: "",
                paymentStatus: "",
                paymentIntentId: null,
                paymentIntentStatus: null,
                error: "Impossible d'interroger Stripe côté serveur (aucune clé ni endpoint de vérification configuré).",
            };
        }

        // Extraction normalisée
        const status = sessionData.status;
        const paymentStatus = sessionData.payment_status || sessionData.paymentStatus;
        const amountTotal = sessionData.amount_total ?? sessionData.amountTotal ?? 0;
        const currency = (sessionData.currency || "").toLowerCase();

        let paymentIntentId: string | null = null;
        let paymentIntentStatus: string | null = null;

        if (typeof sessionData.payment_intent === "object" && sessionData.payment_intent !== null) {
            paymentIntentId = sessionData.payment_intent.id || null;
            paymentIntentStatus = sessionData.payment_intent.status || null;
        } else if (typeof sessionData.payment_intent === "string") {
            paymentIntentId = sessionData.payment_intent;
            paymentIntentStatus = sessionData.paymentIntentStatus || (paymentStatus === "paid" ? "succeeded" : null);
        } else if (sessionData.paymentIntentId) {
            paymentIntentId = sessionData.paymentIntentId;
            paymentIntentStatus = sessionData.paymentIntentStatus || (paymentStatus === "paid" ? "succeeded" : null);
        }

        // Vérification 1 : Session terminée et payée
        if (status !== "complete" || paymentStatus !== "paid") {
            return {
                valid: false,
                sessionId,
                amountTotal,
                currency,
                status,
                paymentStatus,
                paymentIntentId,
                paymentIntentStatus,
                error: `La session Stripe n'est pas confirmée comme terminée et payée (status: '${status}', payment_status: '${paymentStatus}').`,
            };
        }

        // Vérification 2 : PaymentIntent réussi si présent
        if (paymentIntentStatus && paymentIntentStatus !== "succeeded") {
            return {
                valid: false,
                sessionId,
                amountTotal,
                currency,
                status,
                paymentStatus,
                paymentIntentId,
                paymentIntentStatus,
                error: `Le PaymentIntent Stripe associé n'a pas le statut 'succeeded' (statut actuel: '${paymentIntentStatus}').`,
            };
        }

        return {
            valid: true,
            sessionId,
            amountTotal,
            currency,
            status,
            paymentStatus,
            paymentIntentId,
            paymentIntentStatus,
        };
    } catch (err: any) {
        return {
            valid: false,
            sessionId,
            amountTotal: 0,
            currency: "",
            status: "",
            paymentStatus: "",
            paymentIntentId: null,
            paymentIntentStatus: null,
            error: `Erreur lors de la vérification Stripe: ${err.message}`,
        };
    }
}

export async function POST(request: Request) {
    try {
        // 1. Contrôle d'accès strict : vérification du jeton et privilèges admin
        const adminUser = await verifyAdminRequest(request);

        const body = await request.json().catch(() => ({}));
        const action = body.action || "list";

        const db = getAdminFirestore();
        const anomaliesCollection = db.collection("payment_anomalies");

        // Action : Mise à jour du statut de traitement avec note d'audit
        if (action === "update_status") {
            const { anomalyId, status, auditNote } = body;

            if (!anomalyId) {
                return NextResponse.json(
                    { error: "Identifiant d'anomalie (anomalyId) manquant." },
                    { status: 400 }
                );
            }

            const validStatuses = ["requires_manual_action", "requires_investigation", "in_progress", "resolved"];
            if (!status || !validStatuses.includes(status)) {
                return NextResponse.json(
                    { error: `Statut invalide. Valeurs autorisées : ${validStatuses.join(", ")}.` },
                    { status: 400 }
                );
            }

            const anomalyRef = anomaliesCollection.doc(anomalyId);
            const anomalySnap = await anomalyRef.get();

            if (!anomalySnap.exists) {
                return NextResponse.json(
                    { error: `Incident ${anomalyId} introuvable.` },
                    { status: 404 }
                );
            }

            const anomalyData = anomalySnap.data() as any;
            const nowIso = new Date().toISOString();

            const existingAuditTrail = Array.isArray(anomalyData.auditTrail)
                ? anomalyData.auditTrail
                : [];

            const newAuditEntry = {
                status,
                auditNote: auditNote?.trim() || null,
                updatedBy: adminUser.email || adminUser.uid || "admin",
                updatedAt: nowIso,
            };

            const updatedData = {
                status,
                lastAuditNote: auditNote?.trim() || anomalyData.lastAuditNote || null,
                lastHandledBy: adminUser.email || adminUser.uid || "admin",
                updatedAt: nowIso,
                auditTrail: [...existingAuditTrail, newAuditEntry],
            };

            await anomalyRef.set(updatedData, { merge: true });

            return NextResponse.json({
                success: true,
                anomalyId,
                status,
                auditNote: auditNote?.trim() || null,
                updatedAt: nowIso,
            });
        }

        // Action : Rapprochement vérifié d'un paiement Stripe orphelin vers une commande légitime
        if (action === "reconcile_orphan") {
            const { anomalyId, targetOrderId, auditNote } = body;

            if (!anomalyId || !targetOrderId) {
                return NextResponse.json(
                    { error: "L'identifiant d'anomalie (anomalyId) et la commande cible (targetOrderId) sont requis." },
                    { status: 400 }
                );
            }

            const anomalyRef = anomaliesCollection.doc(anomalyId);
            const anomalySnap = await anomalyRef.get();

            if (!anomalySnap.exists) {
                return NextResponse.json(
                    { error: `Incident ${anomalyId} introuvable.` },
                    { status: 404 }
                );
            }

            const anomalyData = anomalySnap.data() as any;
            const stripeSessionId = anomalyData.sessionId || anomalyId;

            // 1. Récupération et vérification de la session Stripe côté serveur à partir d'un identifiant fiable
            // Confirme que la session est 'complete' et 'paid', et que le PaymentIntent est 'succeeded'
            const stripeVerification = await verifyStripeSessionOnServer(stripeSessionId);
            if (!stripeVerification.valid) {
                return NextResponse.json(
                    {
                        error: `Vérification Stripe échouée : ${stripeVerification.error}`,
                        code: "STRIPE_VERIFICATION_FAILED",
                        details: stripeVerification,
                    },
                    { status: 400 }
                );
            }

            // 2. Contrôle de devise certifiée par Stripe
            if (stripeVerification.currency !== "eur") {
                return NextResponse.json(
                    {
                        error: `Devise non supportée (${stripeVerification.currency}). Seule la devise EUR peut être rapprochée.`,
                        code: "INVALID_CURRENCY",
                    },
                    { status: 400 }
                );
            }

            const verifiedAmountCents = stripeVerification.amountTotal;
            const verifiedPaymentIntentId = stripeVerification.paymentIntentId || anomalyData.paymentIntentId || null;

            const orderRef = db.collection("orders").doc(targetOrderId);
            const sessionLockRef = db.collection("reconciled_payments").doc(stripeSessionId);
            const piLockRef = verifiedPaymentIntentId
                ? db.collection("reconciled_payments").doc(verifiedPaymentIntentId)
                : null;

            const nowIso = new Date().toISOString();
            const adminIdentifier = adminUser.email || adminUser.uid || "admin";

            let reconciledAmountEur = 0;

            // 3, 4 & 5. Exécution transactionnelle atomique Firestore :
            // - Revalidation atomique de l'état de la commande au moment exact de l'écriture
            // - Vérification d'unicité (session & paymentIntent) contre les doubles rapprochements et requêtes concurrentes
            // - Vérification que le montant certifié Stripe correspond au solde dû
            try {
                await db.runTransaction(async (transaction: any) => {
                    // A. Revalidation de l'anomalie
                    const freshAnomalyDoc = await transaction.get(anomalyRef);
                    if (!freshAnomalyDoc.exists) {
                        throw new Error("ANOMALY_NOT_FOUND");
                    }
                    const freshAnomaly = freshAnomalyDoc.data();
                    if (freshAnomaly.status === "resolved" || freshAnomaly.reconciledOrderId) {
                        throw new Error("ANOMALY_ALREADY_RESOLVED");
                    }

                    // B. Revalidation ATOMIQUE de l'état de la commande au moment de l'écriture
                    const freshOrderDoc = await transaction.get(orderRef);
                    if (!freshOrderDoc.exists) {
                        throw new Error("ORDER_NOT_FOUND");
                    }
                    const freshOrder = freshOrderDoc.data();

                    if (freshOrder.status === "paid" || freshOrder.balanceStatus === "paid") {
                        throw new Error("ORDER_ALREADY_PAID");
                    }

                    if (freshOrder.status !== "deposit_paid" && !freshOrder.isReservation) {
                        throw new Error("ORDER_NOT_ELIGIBLE");
                    }

                    // C. Vérification de concordance du montant certifié Stripe avec le solde dû
                    const expectedTotalBalance = freshOrder.totalBalanceDue || freshOrder.total_balance_due || (39.99 + (freshOrder.shippingFeeDue || 4.90));
                    const expectedCents = Math.round(expectedTotalBalance * 100);

                    if (Math.abs(verifiedAmountCents - expectedCents) > 1) {
                        throw new Error(`AMOUNT_MISMATCH:${verifiedAmountCents}:${expectedCents}`);
                    }

                    // D. Verrouillage d'unicité : empêche qu'une même session ou un même PaymentIntent
                    // soit rapproché de plusieurs commandes, y compris lors de requêtes concurrentes
                    const sessionLockDoc = await transaction.get(sessionLockRef);
                    if (sessionLockDoc.exists) {
                        throw new Error("SESSION_ALREADY_RECONCILED");
                    }

                    if (piLockRef) {
                        const piLockDoc = await transaction.get(piLockRef);
                        if (piLockDoc.exists) {
                            throw new Error("PAYMENT_INTENT_ALREADY_RECONCILED");
                        }
                    }

                    reconciledAmountEur = verifiedAmountCents / 100;

                    const existingAuditTrail = Array.isArray(freshAnomaly.auditTrail)
                        ? freshAnomaly.auditTrail
                        : [];

                    const newAuditEntry = {
                        action: "reconcile_orphan",
                        status: "resolved",
                        targetOrderId,
                        sessionId: stripeSessionId,
                        paymentIntentId: verifiedPaymentIntentId,
                        amountTotal: verifiedAmountCents,
                        auditNote: auditNote?.trim() || `Rapprochement manuel de la session orpheline avec la commande ${targetOrderId}`,
                        updatedBy: adminIdentifier,
                        updatedAt: nowIso,
                    };

                    // Pose atomique des verrous d'unicité
                    transaction.set(sessionLockRef, {
                        type: "session_lock",
                        sessionId: stripeSessionId,
                        paymentIntentId: verifiedPaymentIntentId,
                        targetOrderId,
                        anomalyId,
                        reconciledBy: adminIdentifier,
                        reconciledAt: nowIso,
                    });

                    if (piLockRef && verifiedPaymentIntentId) {
                        transaction.set(piLockRef, {
                            type: "payment_intent_lock",
                            sessionId: stripeSessionId,
                            paymentIntentId: verifiedPaymentIntentId,
                            targetOrderId,
                            anomalyId,
                            reconciledBy: adminIdentifier,
                            reconciledAt: nowIso,
                        });
                    }

                    // Mise à jour atomique de la commande
                    transaction.set(orderRef, {
                        status: "paid",
                        balanceStatus: "paid",
                        balance_status: "paid",
                        balancePaidAt: nowIso,
                        balanceAmountPaid: verifiedAmountCents,
                        balanceSessionId: stripeSessionId,
                        balancePaymentIntentId: verifiedPaymentIntentId,
                        reconciledFromAnomalyId: anomalyId,
                        reconciledBy: adminIdentifier,
                        reconciledAt: nowIso,
                        updatedAt: nowIso,
                    }, { merge: true });

                    // Clôture atomique de l'anomalie
                    transaction.set(anomalyRef, {
                        status: "resolved",
                        reconciledOrderId: targetOrderId,
                        verifiedAmountCents,
                        lastAuditNote: auditNote?.trim() || `Rapproché avec la commande ${targetOrderId}`,
                        lastHandledBy: adminIdentifier,
                        updatedAt: nowIso,
                        auditTrail: [...existingAuditTrail, newAuditEntry],
                    }, { merge: true });
                });
            } catch (txErr: any) {
                if (txErr.message === "ANOMALY_NOT_FOUND") {
                    return NextResponse.json({ error: `Incident ${anomalyId} introuvable.` }, { status: 404 });
                }
                if (txErr.message === "ANOMALY_ALREADY_RESOLVED") {
                    return NextResponse.json({ error: "Cet incident a déjà été résolu." }, { status: 409 });
                }
                if (txErr.message === "ORDER_NOT_FOUND") {
                    return NextResponse.json({ error: `Commande cible ${targetOrderId} introuvable.` }, { status: 404 });
                }
                if (txErr.message === "ORDER_ALREADY_PAID") {
                    return NextResponse.json({
                        error: `La commande ${targetOrderId} est déjà marquée comme payée. Rapprochement impossible pour éviter un double paiement.`,
                        code: "ORDER_ALREADY_PAID",
                    }, { status: 400 });
                }
                if (txErr.message === "ORDER_NOT_ELIGIBLE") {
                    return NextResponse.json({
                        error: `La commande ${targetOrderId} n'est pas une réservation en attente de solde.`,
                        code: "ORDER_NOT_ELIGIBLE",
                    }, { status: 400 });
                }
                if (txErr.message.startsWith("AMOUNT_MISMATCH")) {
                    const [, rec, exp] = txErr.message.split(":");
                    const recEur = (parseInt(rec, 10) / 100).toFixed(2);
                    const expEur = (parseInt(exp, 10) / 100).toFixed(2);
                    return NextResponse.json({
                        error: `Rapprochement ambigu refusé : le montant certifié par Stripe (${recEur} €) ne correspond pas au solde attendu (${expEur} €) sur la commande ${targetOrderId}.`,
                        code: "AMOUNT_MISMATCH",
                        receivedCents: parseInt(rec, 10),
                        expectedCents: parseInt(exp, 10),
                    }, { status: 400 });
                }
                if (txErr.message === "SESSION_ALREADY_RECONCILED") {
                    return NextResponse.json({
                        error: `La session Stripe ${stripeSessionId} a déjà été rapprochée d'une commande. Double rapprochement strictement interdit.`,
                        code: "SESSION_ALREADY_RECONCILED",
                    }, { status: 409 });
                }
                if (txErr.message === "PAYMENT_INTENT_ALREADY_RECONCILED") {
                    return NextResponse.json({
                        error: `Le PaymentIntent Stripe ${verifiedPaymentIntentId} a déjà été rapproché d'une commande. Double rapprochement strictement interdit.`,
                        code: "PAYMENT_INTENT_ALREADY_RECONCILED",
                    }, { status: 409 });
                }
                console.error("[reconcile_orphan] Erreur transaction:", txErr);
                return NextResponse.json({ error: `Erreur lors de la transaction Firestore: ${txErr.message}` }, { status: 500 });
            }

            return NextResponse.json({
                success: true,
                anomalyId,
                targetOrderId,
                status: "resolved",
                reconciledAmount: reconciledAmountEur,
                sessionId: stripeSessionId,
                paymentIntentId: verifiedPaymentIntentId,
                updatedAt: nowIso,
            });
        }

        // Action par défaut : Consultation et listing des incidents
        const snapshot = await anomaliesCollection.get();
        const anomalies = snapshot.docs.map((doc) => {
            const data = doc.data();

            // Sérialisation sécurisée des timestamps Firestore
            let detectedAt = data.detectedAt;
            if (detectedAt && typeof detectedAt.toDate === "function") {
                detectedAt = detectedAt.toDate().toISOString();
            } else if (detectedAt && detectedAt._seconds) {
                detectedAt = new Date(detectedAt._seconds * 1000).toISOString();
            }

            let updatedAt = data.updatedAt;
            if (updatedAt && typeof updatedAt.toDate === "function") {
                updatedAt = updatedAt.toDate().toISOString();
            } else if (updatedAt && updatedAt._seconds) {
                updatedAt = new Date(updatedAt._seconds * 1000).toISOString();
            }

            return {
                id: doc.id,
                ...data,
                detectedAt: detectedAt || null,
                updatedAt: updatedAt || null,
            };
        });

        // Tri par date de détection décroissante (plus récent d'abord)
        anomalies.sort((a, b) => {
            const dateA = a.detectedAt ? new Date(a.detectedAt).getTime() : 0;
            const dateB = b.detectedAt ? new Date(b.detectedAt).getTime() : 0;
            return dateB - dateA;
        });

        return NextResponse.json({
            success: true,
            anomalies,
            count: anomalies.length,
        });

    } catch (error: any) {
        console.error("[api/admin/payment-anomalies] Erreur:", error);
        const status = error.message?.includes("privilèges administrateur")
            ? 403
            : (error.message?.includes("Jeton") ? 401 : 500);

        return NextResponse.json({ error: error.message }, { status });
    }
}
