// =============================================
// Types — Système d'invitations Naaya
// =============================================
// Décrit le modèle de données d'une invitation "Enregistrer une histoire"
// stockée dans la collection Firestore `storyInvitations`.
//
// Cycle de vie du statut :
//   valid → (accès au studio) → valid → (finalisation) → consumed
//   valid → (expiresAt dépassé) → expired [vérifié côté serveur]
// =============================================

// ────────────────────────────────────────────
// Statut d'une invitation
// ────────────────────────────────────────────

/**
 * Les états possibles d'une invitation.
 *
 * - "valid"    : L'invitation est active et peut être utilisée (même si firstAccessAt est déjà renseigné)
 * - "consumed" : L'enregistrement a été finalisé (consumedAt est renseigné) — accès refusé
 * - "expired"  : La date expiresAt est dépassée — accès refusé
 * - "invalid"  : Le token est inconnu, malformé, ou le storyId est manquant
 * - "error"    : Erreur serveur/réseau lors de la vérification
 */
export type InvitationStatus =
    | "valid"
    | "consumed"
    | "expired"
    | "invalid"
    | "error";

// ────────────────────────────────────────────
// Résultat de la validation (retourné par validateInvitationAction)
// ────────────────────────────────────────────

/**
 * Résultat renvoyé par `validateInvitationAction`.
 * Contient le statut de l'invitation et, si valide, les données nécessaires à l'UI.
 */
export interface InvitationValidationResult {
    /** Statut de l'invitation */
    status: InvitationStatus;

    /** Prénom de l'invité (ex: "Mamie Régine") — disponible si status === "valid" */
    guestName?: string;

    /**
     * ID de l'histoire à enregistrer — disponible si status === "valid".
     * Obligatoire pour que la redirection vers le studio fonctionne.
     */
    storyId?: string;

    /**
     * Message d'erreur technique (non affiché à l'utilisateur, pour les logs).
     * Présent uniquement si status === "error".
     */
    errorMessage?: string;
}

// ────────────────────────────────────────────
// Résultat de l'enregistrement d'un accès (recordInvitationAccessAction)
// ────────────────────────────────────────────

/**
 * Résultat renvoyé par `recordInvitationAccessAction`.
 * Indique si l'horodatage d'accès a bien été enregistré.
 */
export interface InvitationAccessResult {
    success: boolean;
    /** Vrai si c'est le tout premier accès (firstAccessAt vient d'être créé) */
    isFirstAccess?: boolean;
    error?: string;
}

// ────────────────────────────────────────────
// Résultat de la consommation finale (consumeInvitationAction)
// ────────────────────────────────────────────

/**
 * Résultat renvoyé par `consumeInvitationAction`.
 * Appelé uniquement lors de la finalisation de l'enregistrement.
 */
export interface InvitationConsumeResult {
    success: boolean;
    /** Message d'erreur métier lisible (ex: "déjà consommée", "expirée") */
    error?: string;
}

// ────────────────────────────────────────────
// Document Firestore (interface interne — usage serveur uniquement)
// ────────────────────────────────────────────

/**
 * Structure d'un document dans la collection Firestore `storyInvitations`.
 * Usage côté serveur (Server Actions) uniquement — jamais exposé au client.
 *
 * Le document est identifié par son `token` (utilisé comme ID de document).
 */
export interface StoryInvitationDocument {
    /** Token unique = ID du document Firestore */
    token: string;

    /** Prénom ou nom de l'invité (affiché dans l'UI de bienvenue) */
    guestName: string;

    /**
     * ID de l'histoire à enregistrer (référence dans la collection appropriée).
     * Obligatoire — une invitation sans storyId est invalide.
     */
    storyId: string;

    /** Timestamp de création de l'invitation */
    createdAt: FirebaseFirestore.Timestamp;

    /** Date d'expiration — l'invitation est refusée si la date est dépassée */
    expiresAt: FirebaseFirestore.Timestamp;

    /**
     * Timestamp du 1er accès au studio.
     * Null tant que l'invité n'a pas cliqué sur "Enregistrer mon histoire".
     */
    firstAccessAt: FirebaseFirestore.Timestamp | null;

    /**
     * Timestamp du dernier accès au studio.
     * Mis à jour à chaque retour de l'invité.
     */
    lastAccessAt: FirebaseFirestore.Timestamp | null;

    /**
     * Timestamp de finalisation de l'enregistrement.
     * Null tant que l'invité n'a pas cliqué sur "Terminer l'enregistrement".
     * Passe à now uniquement lors de la consommation finale (transaction atomique).
     */
    consumedAt: FirebaseFirestore.Timestamp | null;

    /**
     * UID Firebase Auth (connexion anonyme) de l'invité.
     * Assigné lors du 1er accès, conservé pour tous les accès suivants.
     */
    usedByUid: string | null;

    /**
     * Statut calculé de l'invitation.
     * - "valid"    : accessible (même après un 1er accès)
     * - "consumed" : finalisé, plus aucun accès possible
     * - "expired"  : dépassement de expiresAt (mis à jour côté serveur)
     */
    status: "valid" | "consumed" | "expired";
}
