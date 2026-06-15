"use server";

// =============================================
// Server Actions — Système d'invitations Naaya
// =============================================
// Trois actions sécurisées pour gérer le parcours "Enregistrer une histoire"
// via un lien d'invitation (accès invité sans compte).
//
// Toutes les opérations Firestore passent par le SDK Admin (côté serveur).
// Aucune lecture/écriture directe depuis le client n'est autorisée.
//
// Cycle de vie :
//   1. validateInvitationAction(token)       → Lecture seule, statut + données
//   2. recordInvitationAccessAction(t, uid)  → Transaction : firstAccessAt / lastAccessAt
//   3. consumeInvitationAction(t, uid)       → Transaction : consumedAt = now (finalisation)
// =============================================

import { getAdminFirestore, getFirebaseAdminApp } from "@/lib/firebase-admin";
import { getAuth } from "firebase-admin/auth";
import { FieldValue } from "firebase-admin/firestore";
import type {
    InvitationValidationResult,
    InvitationAccessResult,
    InvitationConsumeResult,
    StoryInvitationDocument,
} from "@/types/invitation";

// ────────────────────────────────────────────────────────────────────────────
// Utilitaire interne : vérification du token Firebase ID
// ────────────────────────────────────────────────────────────────────────────

/**
 * Vérifie un Firebase ID token (connexion anonyme ou standard) et retourne l'UID.
 * Lève une erreur si le token est invalide ou expiré.
 */
async function verifyFirebaseToken(idToken: string): Promise<string> {
    if (!idToken) {
        throw new Error("Jeton d'authentification manquant.");
    }
    getFirebaseAdminApp();
    const decoded = await getAuth().verifyIdToken(idToken);
    return decoded.uid;
}

// ────────────────────────────────────────────────────────────────────────────
// 1. validateInvitationAction
// ────────────────────────────────────────────────────────────────────────────

/**
 * Valide un token d'invitation sans aucune écriture Firestore.
 *
 * Vérifie dans l'ordre :
 *   1. Le document existe dans `storyInvitations`
 *   2. Le storyId est présent (obligatoire)
 *   3. La date d'expiration n'est pas dépassée
 *   4. L'invitation n'a pas déjà été consommée (consumedAt == null)
 *
 * @param token — Token brut extrait de l'URL (?token=...)
 * @returns InvitationValidationResult avec statut + données si valide
 */
export async function validateInvitationAction(
    token: string
): Promise<InvitationValidationResult> {
    // Validation basique du token (évite les requêtes inutiles)
    if (!token || typeof token !== "string" || token.trim().length < 8) {
        return { status: "invalid" };
    }

    try {
        const db = getAdminFirestore();
        const docRef = db.collection("storyInvitations").doc(token.trim());
        const docSnap = await docRef.get();

        // ── 1. Document inexistant → token inconnu
        if (!docSnap.exists) {
            console.warn(`[Invitation] Token inconnu : "${token}"`);
            return { status: "invalid" };
        }

        const data = docSnap.data() as StoryInvitationDocument;

        // ── 2. storyId manquant → invitation mal configurée
        if (!data.storyId) {
            console.error(`[Invitation] Token "${token}" sans storyId — invitation invalide.`);
            return { status: "invalid" };
        }

        // ── 3. Expiration : vérification côté serveur (non falsifiable)
        const now = new Date();
        const expiresAt = data.expiresAt?.toDate();
        if (!expiresAt || now > expiresAt) {
            console.info(`[Invitation] Token "${token}" expiré le ${expiresAt?.toISOString()}.`);
            return { status: "expired", guestName: data.guestName };
        }

        // ── 4. Déjà consommée : consumedAt présent
        if (data.consumedAt !== null && data.consumedAt !== undefined) {
            console.info(`[Invitation] Token "${token}" déjà consommé le ${data.consumedAt?.toDate().toISOString()}.`);
            return { status: "consumed", guestName: data.guestName };
        }

        // ── Tout est bon : invitation valide
        return {
            status: "valid",
            guestName: data.guestName,
            storyId: data.storyId,
        };
    } catch (error: any) {
        console.error("[Invitation] Erreur lors de la validation :", error);
        return {
            status: "error",
            errorMessage: error?.message || "Erreur serveur inconnue.",
        };
    }
}

// ────────────────────────────────────────────────────────────────────────────
// 2. recordInvitationAccessAction
// ────────────────────────────────────────────────────────────────────────────

/**
 * Enregistre l'accès de l'invité au studio via une TRANSACTION ATOMIQUE Firestore.
 *
 * Ce que fait la transaction :
 *   a. Re-vérifie que l'invitation est valide (non expirée, non consommée)
 *   b. Écrit `firstAccessAt` uniquement si c'est le 1er accès (null → timestamp)
 *   c. Met à jour `lastAccessAt` (toujours, à chaque accès)
 *   d. Assigne `usedByUid` si c'est le 1er accès
 *   e. Ne modifie JAMAIS `consumedAt` ni `status`
 *
 * L'invité peut revenir autant de fois que nécessaire tant que
 * `consumedAt` est null et que `expiresAt` n'est pas dépassé.
 *
 * @param token   — Token d'invitation
 * @param idToken — Firebase ID token de l'utilisateur anonyme connecté
 */
export async function recordInvitationAccessAction(
    token: string,
    idToken: string
): Promise<InvitationAccessResult> {
    if (!token || !idToken) {
        return { success: false, error: "Paramètres manquants." };
    }

    try {
        // ── Vérification du token Firebase Auth
        const uid = await verifyFirebaseToken(idToken);

        const db = getAdminFirestore();
        const docRef = db.collection("storyInvitations").doc(token.trim());

        let isFirstAccess = false;

        // ── TRANSACTION ATOMIQUE : protège contre les race conditions
        await db.runTransaction(async (transaction) => {
            const docSnap = await transaction.get(docRef);

            if (!docSnap.exists) {
                throw new Error("Invitation introuvable.");
            }

            const data = docSnap.data() as StoryInvitationDocument;

            // Re-vérification dans la transaction (état peut avoir changé)
            const now = new Date();
            const expiresAt = data.expiresAt?.toDate();
            if (!expiresAt || now > expiresAt) {
                throw new Error("L'invitation a expiré.");
            }
            if (data.consumedAt !== null && data.consumedAt !== undefined) {
                throw new Error("L'invitation a déjà été consommée.");
            }

            // Détermination si c'est le 1er accès
            isFirstAccess = data.firstAccessAt === null || data.firstAccessAt === undefined;

            // Mise à jour des champs d'accès
            const updateData: Record<string, any> = {
                lastAccessAt: FieldValue.serverTimestamp(),
            };

            // Uniquement au 1er accès
            if (isFirstAccess) {
                updateData.firstAccessAt = FieldValue.serverTimestamp();
                updateData.usedByUid = uid;
            }

            transaction.update(docRef, updateData);
        });

        console.info(
            `[Invitation] Accès enregistré pour le token "${token}" par UID "${uid}". Premier accès : ${isFirstAccess}`
        );

        return { success: true, isFirstAccess };
    } catch (error: any) {
        console.error("[Invitation] Erreur lors de l'enregistrement d'accès :", error);
        return {
            success: false,
            error: error?.message || "Erreur serveur lors de l'accès.",
        };
    }
}

// ────────────────────────────────────────────────────────────────────────────
// 3. consumeInvitationAction
// ────────────────────────────────────────────────────────────────────────────

/**
 * Consomme définitivement une invitation via une TRANSACTION ATOMIQUE Firestore.
 * Appelée UNIQUEMENT lors de la finalisation de l'enregistrement audio.
 *
 * Ce que fait la transaction :
 *   a. Re-vérifie que l'invitation n'est pas expirée
 *   b. Re-vérifie que `consumedAt` est encore null (idempotence)
 *   c. Écrit `consumedAt = now` et `status = "consumed"`
 *   d. Confirme `usedByUid = uid`
 *
 * La double vérification dans la transaction garantit qu'une soumission
 * simultanée (double-clic, réseau dupliqué) ne peut jamais consommer deux fois.
 *
 * @param token   — Token d'invitation
 * @param idToken — Firebase ID token de l'utilisateur anonyme connecté
 */
export async function consumeInvitationAction(
    token: string,
    idToken: string
): Promise<InvitationConsumeResult> {
    if (!token || !idToken) {
        return { success: false, error: "Paramètres manquants." };
    }

    try {
        // ── Vérification du token Firebase Auth
        const uid = await verifyFirebaseToken(idToken);

        const db = getAdminFirestore();
        const docRef = db.collection("storyInvitations").doc(token.trim());

        // ── TRANSACTION ATOMIQUE : consommation finale
        await db.runTransaction(async (transaction) => {
            const docSnap = await transaction.get(docRef);

            if (!docSnap.exists) {
                throw new Error("Invitation introuvable.");
            }

            const data = docSnap.data() as StoryInvitationDocument;

            // ── Vérification d'expiration
            const now = new Date();
            const expiresAt = data.expiresAt?.toDate();
            if (!expiresAt || now > expiresAt) {
                throw new Error("L'invitation a expiré. Impossible de finaliser l'enregistrement.");
            }

            // ── Vérification idempotence : déjà consommée ?
            if (data.consumedAt !== null && data.consumedAt !== undefined) {
                if (data.usedByUid === uid) {
                    console.info(`[Invitation] Idempotence : Token "${token}" déjà consommé par le même utilisateur.`);
                    return; // Sortir silencieusement, la transaction se termine sans erreur
                }
                throw new Error("Cet enregistrement a déjà été finalisé.");
            }

            // ── Consommation finale
            transaction.update(docRef, {
                consumedAt: FieldValue.serverTimestamp(),
                lastAccessAt: FieldValue.serverTimestamp(),
                usedByUid: uid, // Confirmation (au cas où usedByUid ne serait pas encore set)
                status: "consumed",
            });
        });

        console.info(
            `[Invitation] Token "${token}" consommé définitivement par UID "${uid}".`
        );

        return { success: true };
    } catch (error: any) {
        console.error("[Invitation] Erreur lors de la consommation finale :", error);
        return {
            success: false,
            error: error?.message || "Erreur serveur lors de la finalisation.",
        };
    }
}
