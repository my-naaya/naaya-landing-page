// =============================================
// Configuration Brevo centralisée
// =============================================
// Ce fichier est la source unique de vérité pour
// tous les identifiants Brevo (IDs de listes,
// IDs de templates d'email).
//
// NE JAMAIS mettre d'identifiants Brevo en dur
// ailleurs dans le code — toujours importer depuis ici.
// =============================================

const { defineString } = require("firebase-functions/params");

// ─────────────────────────────────────────────
// IDs de listes Brevo (non-sensibles, stockés dans functions/.env)
// ─────────────────────────────────────────────

/**
 * Liste des contacts inscrits via la newsletter (formulaire landing page).
 * Valeur dans functions/.env : BREVO_LIST_ID=<id>
 */
const brevoListId = defineString("BREVO_LIST_ID");

/**
 * Liste des contacts confirmés pour la newsletter principale.
 * Valeur dans functions/.env : BREVO_LIST_NEWSLETTER_ID=<id>
 */
const brevoListNewsletterId = defineString("BREVO_LIST_NEWSLETTER_ID");

// ─────────────────────────────────────────────
// IDs de templates d'email transactionnel Brevo
// ─────────────────────────────────────────────
// Ces IDs correspondent aux templates créés dans le tableau de bord Brevo.
// Modifier un template dans Brevo ne nécessite PAS de redéploiement des functions.

/**
 * Template envoyé après inscription newsletter réussie.
 * À créer dans Brevo → Templates → Email de bienvenue newsletter
 */
const BREVO_TEMPLATE_WELCOME_NEWSLETTER = 1; // ← Remplacer par le vrai ID Brevo

/**
 * Template envoyé après achat (confirmation de commande).
 * À créer dans Brevo → Templates → Confirmation de commande
 */
const BREVO_TEMPLATE_ORDER_CONFIRMATION = 2; // ← Remplacer par le vrai ID Brevo

/**
 * Template envoyé après le passage en statut premium.
 * À créer dans Brevo → Templates → Bienvenue Premium
 */
const BREVO_TEMPLATE_PREMIUM_WELCOME = 3; // ← Remplacer par le vrai ID Brevo

module.exports = {
    brevoListId,
    brevoListNewsletterId,
    BREVO_TEMPLATE_WELCOME_NEWSLETTER,
    BREVO_TEMPLATE_ORDER_CONFIRMATION,
    BREVO_TEMPLATE_PREMIUM_WELCOME,
};
