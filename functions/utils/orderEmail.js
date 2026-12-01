// =============================================
// Module E-mail Transactionnel de Commande (Server-side)
// =============================================
// Génère le gabarit HTML officiel naaya et envoie
// l'e-mail de confirmation via Brevo SMTP API.
// Conforme RGPD : aucune donnée personnelle dans les logs.
// Idempotence & Concurrence : verrou atomique avec attemptId (fencing token)
// et gestion des états ambigus.
// =============================================

const crypto = require("crypto");

/**
 * Durée de validité du verrou d'envoi (en millisecondes).
 * 
 * Justification stricte basée sur les limites d'infrastructure :
 * 1. Firebase Functions v2 (onRequest) : timeout d'exécution par défaut de 60 secondes.
 * 2. Webhook Stripe : attend une réponse sous 20 à 30 secondes avant d'abandonner et planifier un rejeu.
 * 3. Appel HTTP Brevo : configuré avec un timeout strict de 15 secondes via AbortController.
 * 
 * Aucune instance de Cloud Function ne peut survivre au-delà de 60 secondes.
 * En retenant 70 secondes (60s + marge de sécurité de 10s), on garantit de façon
 * certaine que le processus précédent est mort ou a terminé avant qu'une nouvelle
 * tentative ne puisse s'approprier le verrou expiré.
 */
const LOCK_DURATION_MS = 70 * 1000;

/**
 * Exécute une requête fetch avec timeout garanti via AbortController.
 */
async function fetchWithTimeout(url, options, timeoutMs = 15000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal,
        });
        return response;
    } finally {
        clearTimeout(timeoutId);
    }
}

/**
 * Tente de réserver atomiquement le droit d'envoyer l'e-mail pour un sessionId donné.
 * Utilise une transaction Firestore pour empêcher toute concurrence à la milliseconde.
 * 
 * @param {Object} params
 * @param {FirebaseFirestore.Firestore} params.db
 * @param {string} params.sessionId
 * @param {string} params.cleanEmail
 * @param {number} [params.lockDurationMs]
 * @returns {Promise<{
 *   acquired: boolean,
 *   attemptId?: string,
 *   alreadySent?: boolean,
 *   locked?: boolean,
 *   ambiguous?: boolean,
 *   remainingMs?: number,
 *   heldBy?: string
 * }>}
 */
async function acquireOrderEmailLock({ db, sessionId, cleanEmail, lockDurationMs = LOCK_DURATION_MS }) {
    const confirmationRef = db.collection("order_confirmations").doc(sessionId);

    return await db.runTransaction(async (transaction) => {
        const snap = await transaction.get(confirmationRef);
        const now = Date.now();

        if (snap.exists) {
            const data = snap.data();

            // 1. E-mail déjà envoyé avec succès ou réconcilié avec conflit
            if (data.status === "sent" || data.status === "sent_with_conflict") {
                return {
                    acquired: false,
                    alreadySent: true,
                    status: data.status,
                    messageId: data.messageId,
                    duplicateRisk: !!data.duplicateRisk,
                };
            }

            // 2. Résultat ambigu enregistré précédemment (ex: Brevo a accepté mais Firestore a échoué)
            // Pour éviter tout envoi en doublon au client, on refuse un nouvel envoi automatique.
            if (data.status === "ambiguous") {
                return { acquired: false, ambiguous: true, lastError: data.lastError };
            }

            // 3. Verrou actuellement actif
            if (data.status === "sending") {
                const lockedUntil = data.lockedUntilMs || 0;
                if (now <= lockedUntil) {
                    return {
                        acquired: false,
                        locked: true,
                        remainingMs: lockedUntil - now,
                        heldBy: data.attemptId,
                    };
                }
                // Verrou expiré : le travailleur précédent a crashé ou expiré.
                console.warn(`[OrderEmail] Verrou expiré pour session ${sessionId} (ancien attemptId: ${data.attemptId}). Reprise.`);
            }
        }

        // Acquisition du verrou avec attemptId unique (fencing token)
        const attemptId = crypto.randomUUID();
        const lockedUntilMs = now + lockDurationMs;

        transaction.set(confirmationRef, {
            sessionId,
            customerEmail: cleanEmail,
            status: "sending",
            attemptId,
            lockedUntilMs,
            lockedAt: new Date().toISOString(),
            attemptsCount: ((snap.exists ? snap.data().attemptsCount : 0) || 0) + 1,
        }, { merge: true });

        return { acquired: true, attemptId };
    });
}

/**
 * Libère ou met à jour le verrou en cas d'échec.
 * Fencing token : vérifie que seul le détenteur actuel (attemptId) peut modifier l'état.
 */
async function releaseOrderEmailLock({ db, sessionId, attemptId, error, ambiguous = false }) {
    const confirmationRef = db.collection("order_confirmations").doc(sessionId);

    return await db.runTransaction(async (transaction) => {
        const snap = await transaction.get(confirmationRef);
        if (!snap.exists) return { released: false, reason: "not_found" };

        const data = snap.data();
        if (data.attemptId !== attemptId) {
            console.warn(`[OrderEmail] Libération ignorée pour ${sessionId} : attemptId périmé (${attemptId} vs ${data.attemptId}).`);
            return { released: false, reason: "fencing_token_mismatch" };
        }

        // Ne jamais rétrograder un statut déjà 'sent'
        if (data.status === "sent") {
            return { released: false, reason: "already_sent" };
        }

        const newStatus = ambiguous ? "ambiguous" : "failed";
        transaction.set(confirmationRef, {
            status: newStatus,
            lastError: error?.message || String(error),
            failedAt: new Date().toISOString(),
            lockedUntilMs: 0, // Libération immédiate pour permettre le rejeu
        }, { merge: true });

        return { released: true, status: newStatus };
    });
}

/**
 * Obtient la référence vers la sous-collection 'attempts' d'une confirmation de commande.
 */
function getAttemptsCollection(db, sessionId) {
    const confirmationRef = db.collection("order_confirmations").doc(sessionId);
    if (typeof confirmationRef.collection === "function") {
        return confirmationRef.collection("attempts");
    }
    return db.collection(`order_confirmations/${sessionId}/attempts`);
}

/**
 * Récupère l'historique des tentatives d'envoi ayant abouti à une acceptation Brevo
 * pour une session donnée.
 */
async function getAcceptedAttempts({ db, sessionId }) {
    const attemptsRef = getAttemptsCollection(db, sessionId);
    if (!attemptsRef || typeof attemptsRef.get !== "function") {
        throw new Error(`Firestore collection 'attempts' non accessible pour la session ${sessionId}`);
    }
    const snap = await attemptsRef.get();
    const accepted = [];

    if (snap && typeof snap.forEach === "function") {
        snap.forEach((doc) => {
            const d = typeof doc.data === "function" ? doc.data() : doc;
            if (d && (d.status === "accepted" || d.messageId)) {
                accepted.push({ id: doc.id, ...d });
            }
        });
    } else if (snap && Array.isArray(snap.docs)) {
        for (const doc of snap.docs) {
            const d = typeof doc.data === "function" ? doc.data() : doc;
            if (d && (d.status === "accepted" || d.messageId)) {
                accepted.push({ id: doc.id, ...d });
            }
        }
    }
    return accepted;
}

/**
 * Finalise l'état canonique comme accepté avec conflit lorsque la tentative active
 * découvre une acceptation antérieure dans l'historique avant d'appeler Brevo.
 * Évite d'envoyer un second e-mail tout en préservant l'historique.
 */
async function resolveCanonicalWithConflictFromHistory({
    db,
    sessionId,
    attemptId,
    cleanEmail,
    customerName,
    amountTotal,
    items,
    customStory,
    priorAttempt,
}) {
    const confirmationRef = db.collection("order_confirmations").doc(sessionId);
    const attemptsCol = getAttemptsCollection(db, sessionId);
    const attemptRef = attemptsCol.doc(attemptId);

    return await db.runTransaction(async (transaction) => {
        const snap = await transaction.get(confirmationRef);
        const data = snap.exists ? snap.data() : null;

        // Fencing : si le verrou actif a changé
        if (data && data.attemptId !== attemptId) {
            console.warn(`[OrderEmail] Réconciliation ignorée pour ${sessionId} : attemptId périmé (${attemptId} vs ${data.attemptId}).`);
            return { success: false, stale: true, reason: "fencing_token_mismatch" };
        }

        // Consigner l'action de cette tentative dans son propre sous-document
        transaction.set(attemptRef, {
            attemptId,
            sessionId,
            status: "reconciled_without_send",
            priorAttemptId: priorAttempt.attemptId || priorAttempt.id,
            priorMessageId: priorAttempt.messageId || null,
            recordedAt: new Date().toISOString(),
        }, { merge: true });

        // Mettre à jour le document canonique avec le statut 'sent_with_conflict'
        transaction.set(confirmationRef, {
            sessionId,
            customerEmail: cleanEmail,
            customerName: customerName || null,
            amountTotal: amountTotal || null,
            status: "sent_with_conflict",
            attemptId,
            messageId: priorAttempt.messageId || null,
            resolvedFromAttemptId: priorAttempt.attemptId || priorAttempt.id,
            duplicateRisk: false, // Pas d'appel Brevo effectué par cette tentative : aucun doublon client
            hasCustomStory: !!customStory?.childName,
            childName: customStory?.childName || null,
            sentAt: priorAttempt.acceptedAt || priorAttempt.recordedAt || new Date().toISOString(),
            conflictResolvedAt: new Date().toISOString(),
            itemCount: (items || []).reduce((acc, it) => acc + (it.quantity || 1), 0),
        }, { merge: true });

        return {
            success: true,
            alreadySent: true,
            status: "sent_with_conflict",
            messageId: priorAttempt.messageId || null,
            duplicateRisk: false,
            resolvedFromHistory: true,
        };
    });
}

/**
 * Finalise le statut de l'e-mail après acceptation confirmée par Brevo.
 * 
 * Fencing strict & protection contre l'écrasement :
 * 1. Si attemptId ne correspond plus au verrou actif (tentative périmée) :
 *    - Ne modifie JAMAIS le document canonique order_confirmations/{sessionId}.
 *    - Consigne son acceptation Brevo dans son sous-document attempts/{attemptId}.
 *    - Retourne un résultat explicite { stale: true }.
 * 2. Si attemptId correspond au verrou actif :
 *    - Consigne son acceptation dans son sous-document attempts/{attemptId}.
 *    - Vérifie s'il existe une autre acceptation dans attempts/ (course réseau in-flight).
 *    - Si oui : conserve les deux résultats et marque le statut 'sent_with_conflict' avec duplicateRisk: true.
 *    - Si non : marque le statut nominal 'sent' avec duplicateRisk: false.
 */
async function finalizeOrderEmailSent({
    db,
    sessionId,
    attemptId,
    cleanEmail,
    customerName,
    amountTotal,
    items,
    customStory,
    messageId,
}) {
    const confirmationRef = db.collection("order_confirmations").doc(sessionId);
    const attemptsCol = getAttemptsCollection(db, sessionId);
    const attemptRef = attemptsCol.doc(attemptId);

    // Vérifier les tentatives acceptées existantes dans l'historique
    // Règle stricte : si la lecture échoue, propager l'erreur
    const acceptedAttempts = await getAcceptedAttempts({ db, sessionId });

    return await db.runTransaction(async (transaction) => {
        const snap = await transaction.get(confirmationRef);
        const data = snap.exists ? snap.data() : null;

        const isStale = !data || data.attemptId !== attemptId;

        if (isStale) {
            console.warn(`[OrderEmail] Tentative périmée ${attemptId} pour ${sessionId} (verrou actif: ${data?.attemptId}). Le document canonique n'est pas modifié.`);

            // Consigner l'acceptation Brevo dans son propre sous-document attempts/{attemptId}
            // Conforme RGPD : aucune donnée personnelle (customerEmail) dans attempts/
            // Si cette écriture échoue, l'erreur est propagée sans marquer la commande comme confirmée
            transaction.set(attemptRef, {
                attemptId,
                sessionId,
                status: "accepted",
                messageId: messageId || null,
                acceptedAt: new Date().toISOString(),
                isStale: true,
            }, { merge: true });

            return {
                success: false,
                stale: true,
                reason: "stale_attempt",
                attemptId,
                messageId,
                activeAttemptId: data?.attemptId || null,
            };
        }

        // Tentative active détentrice du verrou : consigner dans son propre sous-document (sans customerEmail)
        transaction.set(attemptRef, {
            attemptId,
            sessionId,
            status: "accepted",
            messageId: messageId || null,
            acceptedAt: new Date().toISOString(),
            isStale: false,
        }, { merge: true });

        // Identifier si une autre tentative avait également été acceptée (course in-flight)
        const otherAccepted = acceptedAttempts.filter(
            (att) => att.id !== attemptId && att.attemptId !== attemptId && (att.status === "accepted" || att.messageId)
        );

        const hasConflict = otherAccepted.length > 0;
        const newStatus = hasConflict ? "sent_with_conflict" : "sent";

        const updateData = {
            sessionId,
            customerEmail: cleanEmail,
            customerName: customerName || null,
            amountTotal: amountTotal || null,
            status: newStatus,
            attemptId,
            messageId: messageId || null,
            duplicateRisk: hasConflict,
            hasCustomStory: !!customStory?.childName,
            childName: customStory?.childName || null,
            sentAt: new Date().toISOString(),
            itemCount: (items || []).reduce((acc, it) => acc + (it.quantity || 1), 0),
        };

        if (hasConflict) {
            updateData.conflictingMessageIds = otherAccepted.map((a) => a.messageId).filter(Boolean);
            console.warn(`[OrderEmail] Conflit détecté pour ${sessionId} : plusieurs envois Brevo acceptés (${[messageId, ...updateData.conflictingMessageIds].join(", ")}). Risque de doublon conservé.`);
        }

        transaction.set(confirmationRef, updateData, { merge: true });

        return {
            success: true,
            status: newStatus,
            messageId,
            duplicateRisk: hasConflict,
            conflictingAttempts: otherAccepted,
        };
    });
}

/**
 * Construit le sujet et le HTML de l'e-mail de confirmation spécifique aux réservations avec acompte (deposit_paid).
 * 
 * Règles métier strictes (Étape 4) :
 * - Confirme les 30,00 € reçus au titre de l'acompte.
 * - Indique le solde produit restant dû de 39,99 € et les frais de livraison différés (4,90 € selon CGV art. 5).
 * - Précise que le lien de paiement sera envoyé dès confirmation de la production.
 * - Précise que le solde sera dû dans les 30 jours suivant cette notification.
 * - Précise expressément qu'aucun prélèvement automatique n'a lieu.
 * - Ne promet ni expédition sous 24-48h ni priorité de fabrication.
 */
function buildDepositOrderEmail({
    sessionId,
    cleanEmail,
    customerName,
    items,
    customStory,
    depositAmount = 30.00,
    balanceDue = 39.99,
    shippingFeeDue = 4.90,
    totalBalanceDue = 44.89,
}) {
    const emailSubject = customStory?.childName
        ? `✨ Réservation confirmée : l'aventure de ${customStory.childName} commence !`
        : "✨ Confirmation de votre réservation naaya (Acompte bien reçu)";

    const safeItems = Array.isArray(items) ? items : [];

    const itemsHtml = safeItems.length > 0
        ? safeItems.map((item) => `
            <div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #fae8c8; font-size: 14px;">
                <div>
                    <strong style="color: #1a281f;">${item.name || item.title || "Acompte réservation - La boîte à histoires naaya"}</strong>
                    <div style="color: #777; font-size: 12px; margin-top: 2px;">Quantité : ${item.quantity || 1} &bull; Formule avec acompte</div>
                </div>
                <div style="font-weight: bold; color: #1a281f; text-align: right;">
                    ${depositAmount.toFixed(2).replace(".", ",")} €
                </div>
            </div>
        `).join("")
        : `<div style="font-size: 14px; color: #666; padding: 12px 0;">Acompte réservation boîte à histoires naaya (30,00 €)</div>`;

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
                💡 <em>Cette histoire personnalisée sera intégrée dans la conteuse naaya de ${customStory.childName} dès sa fabrication en atelier !</em>
            </p>
        </div>
    ` : "";

    const emailHtml = `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${emailSubject}</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #fffce8; font-family: 'Josefin Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1a281f;">
            <div style="max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 24px; border: 1px solid #fae8c8; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.04);">
                <div style="background-color: #1a281f; padding: 32px 24px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px;">NAAYA</h1>
                    <p style="color: #f6deae; margin: 6px 0 0 0; font-size: 14px;">La boîte à histoires qui fait voyager les enfants</p>
                </div>
                <div style="padding: 32px 28px;">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <span style="display: inline-block; font-size: 40px; margin-bottom: 8px;">✨</span>
                        <h2 style="margin: 0; color: #e94e16; font-size: 22px; font-weight: 700;">Merci pour votre réservation !</h2>
                        <p style="color: #555; font-size: 15px; margin: 8px 0 0 0; line-height: 1.6;">
                            Votre acompte de <strong>${depositAmount.toFixed(2).replace(".", ",")} €</strong> a bien été reçu et validé. Votre boîte à histoires naaya est désormais réservée.
                        </p>
                    </div>
                    <div style="background-color: #f9f9f6; border-radius: 12px; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; color: #666; display: flex; justify-content: space-between;">
                        <span>Référence de réservation :</span>
                        <strong style="color: #1a281f; font-family: monospace;">${sessionId.slice(0, 18)}...</strong>
                    </div>
                    ${customStoryHtml}
                    <div style="margin-top: 24px;">
                        <h4 style="margin: 0 0 12px 0; color: #1a281f; font-size: 15px; text-transform: uppercase; letter-spacing: 0.5px;">Détail de votre réservation</h4>
                        <div style="background-color: #ffffff; border: 1px solid #fae8c8; border-radius: 12px; padding: 8px 16px;">
                            ${itemsHtml}
                            <div style="padding: 12px 0; border-top: 1px solid #fae8c8; font-size: 14px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #555;">Acompte réglé aujourd'hui :</span>
                                    <strong style="color: #1a281f;">${depositAmount.toFixed(2).replace(".", ",")} €</strong>
                                </div>
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #555;">Solde produit restant dû :</span>
                                    <strong style="color: #e94e16;">${balanceDue.toFixed(2).replace(".", ",")} €</strong>
                                </div>
                                <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                                    <span style="color: #555;">Frais de livraison applicables (différés) :</span>
                                    <strong style="color: #1a281f;">${shippingFeeDue.toFixed(2).replace(".", ",")} €</strong>
                                </div>
                                <div style="display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px dashed #fae8c8; font-size: 15px;">
                                    <span style="color: #1a281f; font-weight: bold;">Total du solde à régler ultérieurement :</span>
                                    <strong style="color: #e94e16; font-size: 16px;">${totalBalanceDue.toFixed(2).replace(".", ",")} €</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style="margin-top: 28px; background-color: #fcfbf7; border-radius: 16px; padding: 20px; border: 1px solid #eee;">
                        <h4 style="margin: 0 0 12px 0; color: #1a281f; font-size: 15px;">📦 Prochaines étapes de votre réservation</h4>
                        <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #555; line-height: 1.8;">
                            <li><strong>Confirmation de production :</strong> Dès que la production de votre conteuse est confirmée dans notre atelier, nous vous enverrons un e-mail dédié contenant votre lien de paiement sécurisé pour le solde.</li>
                            <li><strong>Règlement du solde (30 jours) :</strong> Conformément à nos Conditions Générales de Vente (art. 5), vous disposerez de <strong>30 jours</strong> suivant cette notification pour régler le solde restant de ${balanceDue.toFixed(2).replace(".", ",")} € (majoré des ${shippingFeeDue.toFixed(2).replace(".", ",")} € de frais de livraison différés).</li>
                            <li><strong>Aucun prélèvement automatique :</strong> Votre carte ne sera jamais débitée automatiquement. Vous conservez la pleine maîtrise du règlement de votre solde via le lien sécurisé reçu par e-mail.</li>
                            <li><strong>Expédition après règlement du solde :</strong> Dès validation du paiement de votre solde, votre conteuse sera soigneusement expédiée et vous recevrez votre numéro de suivi en direct.</li>
                        </ul>
                    </div>
                    <div style="margin-top: 30px; text-align: center; border-top: 1px solid #fae8c8; padding-top: 20px;">
                        <p style="margin: 0; font-size: 13px; color: #777;">Une question sur votre réservation ?</p>
                        <p style="margin: 6px 0 0 0; font-size: 14px; font-weight: bold; color: #e94e16;">
                            <a href="mailto:contact@my-naaya.com" style="color: #e94e16; text-decoration: none;">contact@my-naaya.com</a>
                        </p>
                    </div>
                </div>
                <div style="background-color: #f7f5ed; padding: 20px; text-align: center; font-size: 12px; color: #888;">
                    <p style="margin: 0 0 4px 0;">naaya &copy; ${new Date().getFullYear()} — Tous droits réservés.</p>
                    <p style="margin: 0;">L'éveil culturel et l'imaginaire des enfants, sans écran et sans onde.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    return { emailSubject, emailHtml };
}

/**
 * Construit le sujet et le HTML de l'e-mail de confirmation.
 * Aiguille automatiquement vers le gabarit d'acompte (deposit_paid)
 * ou préserve le gabarit intégral existant.
 */
function buildOrderEmail({
    sessionId,
    cleanEmail,
    customerName,
    items,
    customStory,
    orderStatus,
    isReservation,
    depositAmount,
    balanceDue,
    shippingFeeDue,
    totalBalanceDue,
}) {
    const safeItems = Array.isArray(items) ? items : [];

    // Détection stricte d'une réservation avec acompte
    const isDepositOrder =
        orderStatus === "deposit_paid" ||
        isReservation === true ||
        safeItems.some((item) => {
            const id = (item.id || item.productId || "").toLowerCase();
            const name = (item.name || item.title || "").toLowerCase();
            return id === "acompte-boite-naaya" || name.includes("acompte") || name.includes("réservation");
        });

    if (isDepositOrder) {
        return buildDepositOrderEmail({
            sessionId,
            cleanEmail,
            customerName,
            items: safeItems,
            customStory,
            depositAmount: typeof depositAmount === "number" ? depositAmount : 30.00,
            balanceDue: typeof balanceDue === "number" ? balanceDue : 39.99,
            shippingFeeDue: typeof shippingFeeDue === "number" ? shippingFeeDue : 4.90,
            totalBalanceDue: typeof totalBalanceDue === "number" ? totalBalanceDue : 44.89,
        });
    }

    // ── GABARIT STANDARD DES COMMANDES INTÉGRALEMENT PAYÉES (PRÉSERVÉ À L'IDENTIQUE) ──
    const emailSubject = customStory?.childName
        ? `✨ Commande confirmée : l'aventure de ${customStory.childName} commence !`
        : "✨ Confirmation de votre commande naaya";

    const itemsHtml = safeItems.length > 0
        ? safeItems.map((item) => `
            <div style="display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #fae8c8; font-size: 14px;">
                <div>
                    <strong style="color: #1a281f;">${item.name || item.title || "Article"}</strong>
                    <div style="color: #777; font-size: 12px; margin-top: 2px;">Quantité : ${item.quantity || 1}</div>
                </div>
                <div style="font-weight: bold; color: #1a281f; text-align: right;">
                    ${(((item.price || 0) * (item.quantity || 1)) / (item.price > 500 ? 100 : 1)).toFixed(2).replace(".", ",")} €
                </div>
            </div>
        `).join("")
        : `<div style="font-size: 14px; color: #666; padding: 12px 0;">Conteuse audio naaya</div>`;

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

    const emailHtml = `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${emailSubject}</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #fffce8; font-family: 'Josefin Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1a281f;">
            <div style="max-width: 600px; margin: 30px auto; background-color: #ffffff; border-radius: 24px; border: 1px solid #fae8c8; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.04);">
                <div style="background-color: #1a281f; padding: 32px 24px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px;">NAAYA</h1>
                    <p style="color: #f6deae; margin: 6px 0 0 0; font-size: 14px;">La conteuse audio sans écran qui fait voyager les enfants</p>
                </div>
                <div style="padding: 32px 28px;">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <span style="display: inline-block; font-size: 40px; margin-bottom: 8px;">✨</span>
                        <h2 style="margin: 0; color: #e94e16; font-size: 22px; font-weight: 700;">Merci pour votre commande !</h2>
                        <p style="color: #555; font-size: 15px; margin: 8px 0 0 0; line-height: 1.6;">Nous préparons votre colis avec le plus grand soin dans notre atelier.</p>
                    </div>
                    <div style="background-color: #f9f9f6; border-radius: 12px; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; color: #666; display: flex; justify-content: space-between;">
                        <span>Référence de transaction :</span>
                        <strong style="color: #1a281f; font-family: monospace;">${sessionId.slice(0, 18)}...</strong>
                    </div>
                    ${customStoryHtml}
                    <div style="margin-top: 24px;">
                        <h4 style="margin: 0 0 12px 0; color: #1a281f; font-size: 15px; text-transform: uppercase; letter-spacing: 0.5px;">Récapitulatif de vos articles</h4>
                        <div style="background-color: #ffffff; border: 1px solid #fae8c8; border-radius: 12px; padding: 8px 16px;">
                            ${itemsHtml}
                        </div>
                    </div>
                    <div style="margin-top: 28px; background-color: #fcfbf7; border-radius: 16px; padding: 20px; border: 1px solid #eee;">
                        <h4 style="margin: 0 0 10px 0; color: #1a281f; font-size: 15px;">📦 Que se passe-t-il maintenant ?</h4>
                        <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #555; line-height: 1.8;">
                            <li><strong>Préparation soignée :</strong> Votre conteuse est inspectée et assemblée sous 24 à 48 heures.</li>
                            <li><strong>Expédition sécurisée :</strong> Dès la remise au transporteur, vous recevrez un e-mail avec votre numéro de suivi en direct.</li>
                            <li><strong>Prête à l'écoute :</strong> Zéro écran, zéro onde, conçue avec des matériaux éco-responsables pour une utilisation autonome en toute sérénité.</li>
                        </ul>
                    </div>
                    <div style="margin-top: 30px; text-align: center; border-top: 1px solid #fae8c8; padding-top: 20px;">
                        <p style="margin: 0; font-size: 13px; color: #777;">Une question ou une modification sur votre commande ?</p>
                        <p style="margin: 6px 0 0 0; font-size: 14px; font-weight: bold; color: #e94e16;">
                            <a href="mailto:contact@my-naaya.com" style="color: #e94e16; text-decoration: none;">contact@my-naaya.com</a>
                        </p>
                    </div>
                </div>
                <div style="background-color: #f7f5ed; padding: 20px; text-align: center; font-size: 12px; color: #888;">
                    <p style="margin: 0 0 4px 0;">naaya &copy; ${new Date().getFullYear()} — Tous droits réservés.</p>
                    <p style="margin: 0;">L'éveil culturel et l'imaginaire des enfants, sans écran et sans onde.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    return { emailSubject, emailHtml };
}

/**
 * Traite et expédie l'e-mail de confirmation de façon atomique, idempotente et récupérable.
 */
async function processOrderConfirmationEmail({
    brevoApiKey,
    sessionId,
    customerEmail,
    customerName,
    amountTotal,
    items,
    customStory,
    db,
    lockDurationMs = LOCK_DURATION_MS,
}) {
    if (!sessionId || !customerEmail) {
        throw new Error("Session ID et email client requis pour confirmation.");
    }

    const cleanEmail = String(customerEmail).trim().toLowerCase();

    // 1. Réservation atomique du verrou avant tout appel externe
    const lockResult = await acquireOrderEmailLock({
        db,
        sessionId,
        cleanEmail,
        lockDurationMs,
    });

    if (lockResult.alreadySent) {
        console.log(`[OrderEmail] E-mail déjà envoyé pour session: ${sessionId}.`);
        return { success: true, alreadySent: true, messageId: lockResult.messageId };
    }

    if (lockResult.ambiguous) {
        console.warn(`[OrderEmail] Session ${sessionId} en état ambigu (${lockResult.lastError}). Envoi automatique suspendu.`);
        return { success: true, alreadySent: false, ambiguous: true };
    }

    if (lockResult.locked) {
        const lockErr = new Error(`[OrderEmail] Verrou actif détenu par ${lockResult.heldBy} pour session ${sessionId}.`);
        lockErr.code = "LOCK_HELD";
        throw lockErr;
    }

    const { attemptId } = lockResult;

    // 1.5 Vérification de l'historique des tentatives pour détecter un succès antérieur (ex: tentative tardive A)
    // Règle stricte : si la lecture de attempts/ échoue, arrêter immédiatement la tentative
    // et propager l'erreur au webhook ; ne jamais continuer vers l'appel Brevo sans vérification d'historique.
    const priorAccepted = await getAcceptedAttempts({ db, sessionId });
    if (priorAccepted.length > 0) {
        console.warn(`[OrderEmail] Acceptation antérieure trouvée dans l'historique pour ${sessionId} (tentative ${priorAccepted[0].attemptId || priorAccepted[0].id}). Envoi Brevo annulé.`);
        const resolution = await resolveCanonicalWithConflictFromHistory({
            db,
            sessionId,
            attemptId,
            cleanEmail,
            customerName,
            amountTotal,
            items,
            customStory,
            priorAttempt: priorAccepted[0],
        });
        return resolution;
    }

    // 1.8 Recherche de données de commande complémentaires (ex: réservation deposit_paid)
    let orderData = null;
    if (db && sessionId) {
        try {
            const orderDoc = await db.collection("orders").doc(sessionId).get();
            if (orderDoc && (orderDoc.exists || typeof orderDoc.data === "function")) {
                orderData = typeof orderDoc.data === "function" ? orderDoc.data() : orderDoc;
            }
        } catch (readErr) {
            // Tolérance aux pannes : fallback transparent
        }
    }

    // 2. Construction du template (acompte ou intégral)
    const { emailSubject, emailHtml } = buildOrderEmail({
        sessionId,
        cleanEmail,
        customerName,
        items,
        customStory,
        orderStatus: orderData?.status,
        isReservation: orderData?.isReservation,
        depositAmount: orderData?.depositAmount || orderData?.deposit_amount,
        balanceDue: orderData?.balanceDue || orderData?.balance_due,
        shippingFeeDue: orderData?.shippingFeeDue || orderData?.shipping_fee_due,
        totalBalanceDue: orderData?.totalBalanceDue || orderData?.total_balance_due,
    });

    // 2.5 Ultime vérification de l'historique juste avant l'appel réseau Brevo
    // Si A a réussi et inscrit son historique pendant la préparation de B,
    // B évite d'envoyer un second e-mail tant que son appel n'est pas encore parti.
    const freshAccepted = await getAcceptedAttempts({ db, sessionId });
    if (freshAccepted.length > 0) {
        console.warn(`[OrderEmail] Acceptation antérieure détectée juste avant l'appel Brevo pour ${sessionId}. Envoi Brevo évité de justesse.`);
        const resolution = await resolveCanonicalWithConflictFromHistory({
            db,
            sessionId,
            attemptId,
            cleanEmail,
            customerName,
            amountTotal,
            items,
            customStory,
            priorAttempt: freshAccepted[0],
        });
        return resolution;
    }

    // 3. Appel de l'API Brevo en dehors de toute transaction Firestore
    if (!brevoApiKey) {
        console.warn("[OrderEmail] Simulation : clé Brevo non fournie.");
        const simResult = await finalizeOrderEmailSent({
            db,
            sessionId,
            attemptId,
            cleanEmail,
            customerName,
            amountTotal,
            items,
            customStory,
            messageId: "simulated-msg",
        });
        return { success: true, simulated: true, messageId: "simulated-msg", ...simResult };
    }

    let response;
    try {
        response = await fetchWithTimeout(
            "https://api.brevo.com/v3/smtp/email",
            {
                method: "POST",
                headers: {
                    "accept": "application/json",
                    "api-key": brevoApiKey,
                    "content-type": "application/json",
                },
                body: JSON.stringify({
                    sender: { name: "naaya", email: "contact@my-naaya.com" },
                    to: [{ email: cleanEmail, name: customerName || undefined }],
                    subject: emailSubject,
                    htmlContent: emailHtml,
                }),
            },
            15000 // 15 secondes max
        );
    } catch (networkErr) {
        // Échec réseau ou timeout AbortController : résultat ambigu (le paquet a pu atteindre Brevo)
        console.error(`[OrderEmail] Erreur réseau/timeout lors de l'appel Brevo pour ${sessionId}:`, networkErr.message);
        await releaseOrderEmailLock({
            db,
            sessionId,
            attemptId,
            error: networkErr,
            ambiguous: true,
        }).catch(() => {});
        throw networkErr;
    }

    // Gestion du résultat HTTP de Brevo
    if (!response.ok) {
        const errDetails = await response.json().catch(() => ({}));
        const brevoErr = new Error(`Brevo HTTP ${response.status}: ${JSON.stringify(errDetails)}`);
        console.warn(`[OrderEmail] Erreur Brevo pour session ${sessionId} - HTTP ${response.status}`);
        
        // Échec avant acceptation : libération immédiate du verrou pour reprise
        await releaseOrderEmailLock({
            db,
            sessionId,
            attemptId,
            error: brevoErr,
            ambiguous: false,
        }).catch(() => {});
        
        throw brevoErr;
    }

    const responseData = await response.json().catch(() => ({}));
    const messageId = responseData.messageId || null;

    // 4. Enregistrement garanti de l'envoi dans Firestore
    let finalizeResult;
    try {
        finalizeResult = await finalizeOrderEmailSent({
            db,
            sessionId,
            attemptId,
            cleanEmail,
            customerName,
            amountTotal,
            items,
            customStory,
            messageId,
        });
    } catch (firestoreErr) {
        console.error(`[OrderEmail] CRITIQUE : Brevo a accepté l'e-mail (${messageId}) mais l'enregistrement Firestore a échoué pour ${sessionId}:`, firestoreErr.message);
        // Brevo a déjà envoyé le message : marquer l'état ambigu pour éviter un double envoi au client
        await releaseOrderEmailLock({
            db,
            sessionId,
            attemptId,
            error: new Error(`Brevo accepted (${messageId}) but Firestore write failed: ${firestoreErr.message}`),
            ambiguous: true,
        }).catch(() => {});
        throw firestoreErr;
    }

    if (finalizeResult && finalizeResult.stale) {
        console.warn(`[OrderEmail] Tentative ${attemptId} pour session ${sessionId} est périmée. Acceptation enregistrée dans attempts/${attemptId}.`);
        return finalizeResult;
    }

    console.log(`[OrderEmail] E-mail confirmé avec succès pour session: ${sessionId} (statut: ${finalizeResult.status}).`);
    return {
        success: true,
        alreadySent: false,
        messageId,
        status: finalizeResult.status,
        duplicateRisk: finalizeResult.duplicateRisk || false,
    };
}

module.exports = {
    LOCK_DURATION_MS,
    acquireOrderEmailLock,
    releaseOrderEmailLock,
    finalizeOrderEmailSent,
    resolveCanonicalWithConflictFromHistory,
    getAcceptedAttempts,
    buildOrderEmail,
    buildDepositOrderEmail,
    processOrderConfirmationEmail,
};
