const { onRequest } = require("firebase-functions/v2/https");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineString, defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const { auth } = require("firebase-functions/v1");
const { BrevoClient } = require("@getbrevo/brevo");
const cors = require("cors")({ origin: true });
const { GoogleGenerativeAI } = require("@google/generative-ai");

const strictCors = require("cors")({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        
        const allowedOrigins = [
            "https://my-naaya.com",
            "https://naaya-landing-page-v37b8.firebaseapp.com",
            "https://naaya-landing-page-v37b8.web.app",
            "http://localhost:3000"
        ];
        
        if (allowedOrigins.includes(origin) || origin.match(/^https:\/\/naaya-landing-page-v37b8--preview-.*\.web\.app$/)) {
            callback(null, true);
        } else {
            console.warn(`Origine bloquée par CORS: ${origin}`);
            callback(new Error("Origine non autorisée"));
        }
    }
});

// ── Secrets Stripe via Firebase Secret Manager ──
// Ces valeurs sont stockées chiffrées dans Google Cloud Secret Manager.
// Ne jamais les mettre en dur dans le code.
const stripeSecretKey = defineSecret("STRIPE_SECRET_KEY");
const stripeWebhookSecret = defineSecret("STRIPE_WEBHOOK_SECRET");
const brevoApiKey = defineSecret("BREVO_SECRET_KEY");
const geminiApiKey = defineSecret("GEMINI_API_KEY");
const recaptchaSecretKey = defineSecret("RECAPTCHA_SECRET_KEY");

admin.initializeApp();

// ── ⚡ OPTIMISATION COLD STARTS: Lazy-loading & Global Caching ──
// Les instances lourdes (Stripe, Brevo) sont initialisées uniquement
// à la première requête et réutilisées sur toutes les requêtes chaudes.
let stripeInstance = null;
function getStripe() {
    if (!stripeInstance) {
        stripeInstance = require("stripe")(stripeSecretKey.value());
    }
    return stripeInstance;
}

let brevoClientInstance = null;
function getBrevoClient() {
    if (!brevoClientInstance) {
        brevoClientInstance = new BrevoClient({ apiKey: brevoApiKey.value() });
    }
    return brevoClientInstance;
}

// =============================================
// Cloud Function — Création de session Stripe
// =============================================
// Reçoit les articles du panier en POST et crée
// une session Stripe Checkout hébergée. Redirige
// vers /success ou /checkout selon le résultat.
// =============================================
exports.createCheckoutSession = onRequest(
    { region: "europe-west1", invoker: "public", secrets: [stripeSecretKey] },
    (req, res) => {
        cors(req, res, async () => {
            // Seules les requêtes POST sont acceptées
            if (req.method !== "POST") {
                return res.status(405).json({
                    success: false,
                    error: "Méthode non autorisée",
                });
            }

            try {
                const { items, newsletter } = req.body;

                // Validation des articles reçus
                if (!items || !Array.isArray(items) || items.length === 0) {
                    return res.status(400).json({
                        success: false,
                        error: "Le panier est vide.",
                    });
                }

                // Utiliser l'instance globale de Stripe (cached)
                const stripe = getStripe();

                // Convertir les articles du panier en "line_items" Stripe
                // Chaque article doit avoir : name, price (en euros), quantity
                const lineItems = items.map((item) => ({
                    price_data: {
                        currency: "eur",
                        product_data: {
                            name: item.name,
                            // Image optionnelle du produit
                            ...(item.image && { images: [item.image] }),
                        },
                        // Stripe attend le prix en centimes (ex: 69.99€ → 6999)
                        unit_amount: Math.round(item.price * 100),
                    },
                    quantity: item.quantity,
                }));

                // Calculer si la livraison est gratuite (seuil : 80€)
                const subtotal = items.reduce(
                    (sum, item) => sum + item.price * item.quantity,
                    0
                );
                const FREE_SHIPPING_THRESHOLD = 80;
                const SHIPPING_COST = 4.9;
                const shippingCost =
                    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;

                // Ajouter les frais de port si nécessaire
                if (shippingCost > 0) {
                    lineItems.push({
                        price_data: {
                            currency: "eur",
                            product_data: {
                                name: "Frais de livraison",
                            },
                            unit_amount: Math.round(shippingCost * 100),
                        },
                        quantity: 1,
                    });
                }

                // Créer la session Stripe Checkout
                const session = await stripe.checkout.sessions.create({
                    payment_method_types: ["card", "klarna"],
                    line_items: lineItems,
                    mode: "payment",
                    // URL de redirection après paiement réussi
                    success_url:
                        "https://my-naaya.com/success?session_id={CHECKOUT_SESSION_ID}",
                    // URL en cas d'annulation (retour au checkout)
                    cancel_url: "https://my-naaya.com/checkout",
                    locale: "fr",
                    metadata: {
                         newsletter: newsletter ? 'true' : 'false'
                    }
                });

                // Renvoyer l'URL de la page Stripe Checkout
                return res.status(200).json({
                    success: true,
                    url: session.url,
                });
            } catch (error) {
                console.error("Erreur Stripe:", error);
                return res.status(500).json({
                    success: false,
                    error: "Une erreur est survenue lors de la création du paiement.",
                });
            }
        });
    }
);

// =============================================
// Cloud Function — Webhook Stripe
// =============================================
// Écoute les événements Stripe et met à jour
// la base de données en conséquence.
//
// Sécurité : valide la signature du webhook pour
// s'assurer que la requête vient bien de Stripe.
//
// Événements gérés :
//   - checkout.session.completed → isPremium: true
// =============================================
exports.handleStripeWebhook = onRequest(
    {
        region: "europe-west1",
        invoker: "public",
        secrets: [stripeSecretKey, stripeWebhookSecret, brevoApiKey],
        // Stripe exige le body brut (non parsé) pour vérifier la signature
        rawBody: true,
    },
    async (req, res) => {
        // Seules les requêtes POST sont acceptées
        if (req.method !== "POST") {
            return res.status(405).send("Méthode non autorisée");
        }

        const sig = req.headers["stripe-signature"];

        // Si la signature est manquante, on rejette
        if (!sig) {
            console.error("Webhook: en-tête stripe-signature manquant");
            return res.status(400).send("Signature manquante");
        }

        let event;

        try {
            // Utiliser l'instance globale de Stripe (cached)
            const stripe = getStripe();

            // Vérifier la signature du webhook pour s'assurer
            // que la requête vient bien de Stripe (anti-fraude)
            event = stripe.webhooks.constructEvent(
                req.rawBody,
                sig,
                stripeWebhookSecret.value()
            );
        } catch (err) {
            console.error("Webhook: signature invalide :", err.message);
            return res.status(400).send(`Webhook Error: ${err.message}`);
        }

        // ── ⚡ OPTIMISATION: Early Return (Retours anticipés) ──
        // Si l'événement n'est pas celui attendu, on stoppe l'exécution immédiatement
        // pour libérer le CPU et le temps d'exécution (réduit les coûts Firebase).
        if (event.type !== "checkout.session.completed") {
            return res.status(200).json({ received: true });
        }

        // ── Traitement de l'événement (checkout.session.completed uniquement) ──
        const session = event.data.object;

        // L'email du client (disponible si le client a renseigné son email)
        const customerEmail = session.customer_details?.email;
        const stripeCustomerId = session.customer;

            if (customerEmail) {
                // ── ⚡ OPTIMISATION: Parallélisme des tâches réseau ──
                // Les mises à jour Firestore et Brevo sont indépendantes.
                // Promise.allSettled les lance en parallèle sans qu'un échec bloque l'autre.

                // 1. Tâche Firestore (Base de données)
                const firestoreTask = async () => {
                    try {
                        const userRecord = await admin.auth().getUserByEmail(customerEmail);
                        const uid = userRecord.uid;

                        await admin.firestore().collection("users").doc(uid).set(
                            {
                                isPremium: true,
                                stripeCustomerId: stripeCustomerId || null,
                                premiumSince: admin.firestore.FieldValue.serverTimestamp(),
                            },
                            { merge: true }
                        );
                        console.log(`Utilisateur ${uid} (${customerEmail}) marqué comme premium.`);
                    } catch (err) {
                        if (err.code === "auth/user-not-found") {
                            console.log(`Achat invité détecté pour ${customerEmail}. Enregistrement dans /guest_orders.`);
                            await admin.firestore().collection("guest_orders").add({
                                email: customerEmail,
                                stripeCustomerId: stripeCustomerId || null,
                                stripeSessionId: session.id,
                                amount: session.amount_total,
                                currency: session.currency,
                                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                            });
                        } else {
                            throw err; // Remonter l'erreur pour que allSettled la capture
                        }
                    }
                };

                // 2. Tâche Brevo (CRM / Emailing)
                const brevoTask = async () => {
                    const brevoAttributes = {
                        PLAN_STATUS: "premium",
                        TAGS: "client_premium"
                    };

                    if (session.metadata && session.metadata.newsletter === 'true') {
                        brevoAttributes.NEWSLETTER_OPT_IN = true;
                    }

                    const response = await fetch("https://api.brevo.com/v3/contacts", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "api-key": brevoApiKey.value(),
                            "Accept": "application/json"
                        },
                        body: JSON.stringify({
                            email: customerEmail,
                            attributes: brevoAttributes,
                            updateEnabled: true
                        })
                    });

                    if (response.ok) {
                        console.log(`Webhook: Contact ${customerEmail} mis à jour en premium sur Brevo.`);
                    } else {
                        const errorData = await response.json();
                        throw new Error(`Erreur Brevo API: ${JSON.stringify(errorData)}`);
                    }
                };

                // Exécuter Firestore et Brevo en même temps
                const results = await Promise.allSettled([firestoreTask(), brevoTask()]);

                // Analyser les résultats pour loguer les erreurs potentielles
                results.forEach((result, index) => {
                    if (result.status === "rejected") {
                        const taskName = index === 0 ? "Firestore" : "Brevo";
                        console.error(`Webhook: La tâche ${taskName} a échoué:`, result.reason);
                        // Note: On ne renvoie pas d'erreur 500 à Stripe si Brevo échoue
                        // car le paiement est bien passé.
                    }
                });

            } else {
                console.warn("Webhook: email client manquant dans la session Stripe.");
            }
        // Confirmer la réception à Stripe (obligatoire sous 30s)
        return res.status(200).json({ received: true });
    }
);

// ── Configuration Brevo centralisée ──
// Toutes les constantes Brevo (listes, templates) viennent de config/brevo.js
const { brevoListId, brevoListNewsletterId } = require("./config/brevo.js");


/**
 * Cloud Function déclenchée lorsqu'un nouveau document est créé dans la collection "registrations"
 * Synchronise automatiquement le contact avec Brevo
 */
exports.syncToBrevo = onDocumentCreated(
    { document: "registrations/{docId}", secrets: [brevoApiKey] },
    async (event) => {
        const snap = event.data;
        if (!snap) {
            return null;
        }

        const data = snap.data();
        const email = data.email;
        const firstName = data.firstName || "";

        try {
            // Utilisation de fetch natif (Node 18+)
            const response = await fetch("https://api.brevo.com/v3/contacts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "api-key": brevoApiKey.value(),
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    attributes: {
                        EMAIL: email,
                        PRENOM: firstName
                    },
                    listIds: [parseInt(brevoListId.value())],
                    updateEnabled: true
                })
            });

            if (response.ok) {
                // Mise à jour du document pour confirmer la synchronisation
                await snap.ref.update({
                    brevoSynced: true,
                    brevoSyncedAt: admin.firestore.FieldValue.serverTimestamp()
                });
            } else {
                const errorData = await response.json();
                console.error("Erreur Brevo:", errorData);
                await snap.ref.update({
                    brevoSynced: false,
                    brevoError: JSON.stringify(errorData)
                });
            }
        } catch (error) {
            console.error("Erreur lors de la synchronisation Brevo:", error);
            await snap.ref.update({
                brevoSynced: false,
                brevoError: error.message
            });
        }

        return null;
    });

/**
 * Trigger Auth: Déclenché à la création d'un compte utilisateur (Firebase Auth)
 * Ajoute l'utilisateur à la liste CLIENTS (ID: 9) sur Brevo avec le taggue d'authentification
 */
exports.onUserCreated = auth.user().onCreate(async (user) => {
        const email = user.email;
        const displayName = user.displayName || "";
        // On peut tenter de parser le prénom si displayName est "Prenom Nom"
        const firstName = displayName.split(' ')[0] || "";
        const lastName = displayName.split(' ').slice(1).join(' ') || "";

        // ── Logique de tagging Auth (Google vs Email) ──
        // Par défaut 'email', mais si le fournisseur est google.com, on bascule
        let signupMethod = 'email';
        if (user.providerData && user.providerData.length > 0) {
            const hasGoogle = user.providerData.some(provider => provider.providerId === 'google.com');
            if (hasGoogle) {
                signupMethod = 'google';
            }
        }

        console.log(`Nouvel utilisateur Auth détecté: ${email}. Sync vers Brevo Liste #9...`);

        try {
            const response = await fetch("https://api.brevo.com/v3/contacts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "api-key": brevoApiKey.value(),
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    attributes: {
                        EMAIL: email,
                        PRENOM: firstName,
                        NOM: lastName,
                        SIGNUP_METHOD: signupMethod
                    },
                    listIds: [9], // ID 9 = Liste Clients Compte
                    updateEnabled: true
                })
            });

            if (response.ok) {
                // OK
            } else {
                const errorData = await response.json();
                console.error("Erreur Brevo Auth Sync:", errorData);
            }
        } catch (error) {
            console.error("Erreur critique sync Brevo Auth:", error);
        }

        return null;
    });

/**
 * Cloud Function HTTP pour le formulaire de contact.
 * Accessible via: https://europe-west1-naaya-landing-page-v37b8.cloudfunctions.net/sendContactEmail
 */
exports.sendContactEmail = onRequest({ region: "europe-west1", invoker: "public", secrets: [brevoApiKey] }, (req, res) => {
    cors(req, res, async () => {
        if (req.method !== 'POST') {
            return res.status(405).json({ success: false, error: "Méthode non autorisée" });
        }

        try {
            const { name, email, subject, message } = req.body;

            if (!name || !email || !subject || !message) {
                return res.status(400).json({ success: false, error: "Tous les champs sont requis." });
            }

            const brevo = getBrevoClient();

            await brevo.transactionalEmails.sendTransacEmail({
                subject: `[naaya] Nouveau message de ${name}`,
                htmlContent: `
                    <div style="font-family: sans-serif; color: #333;">
                        <h2>Nouveau message depuis le formulaire de contact naaya</h2>
                        <p>Vous avez reçu un message de : <strong>${name}</strong> (${email})</p>
                        <p><strong>Sujet :</strong> ${subject}</p>
                        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                        <p><strong>Message :</strong></p>
                        <p style="white-space: pre-wrap;">${message.replace(/\n/g, '<br/>')}</p>
                    </div>
                `,
                sender: { name: "Formulaire naaya", email: "contact@my-naaya.com" },
                to: [{ email: "contact@my-naaya.com", name: "Équipe naaya" }],
                replyTo: { email: email, name: name }
            });

            return res.status(200).json({ success: true, message: "Email envoyé avec succès" });
        } catch (error) {
            console.error("Erreur Brevo détaillée:", error);
            return res.status(500).json({ success: false, error: "L'envoi de l'email a échoué." });
        }
    });
});

// =============================================
// Cloud Function — generateStoryPreview (Gemini)
// =============================================
exports.generateStoryPreview = onRequest(
    { region: "europe-west1", invoker: "public", secrets: [geminiApiKey] },
    (req, res) => {
        strictCors(req, res, async () => {
            if (req.method === 'OPTIONS') {
                return res.status(204).send('');
            }
            if (req.method !== "POST") {
                return res.status(405).json({ success: false, error: "Méthode non autorisée" });
            }

            try {
                const { culture, theme } = req.body;

                if (!culture || !theme) {
                    return res.status(400).json({ success: false, error: "Paramètres manquants (culture, theme)." });
                }

                const genAI = new GoogleGenerativeAI(geminiApiKey.value());
                const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

                const prompt = `Génère un court extrait d'histoire (environ 3-4 phrases, max 60 mots) qui se déroule dans la culture "${culture}" 
avec pour thème "${theme}". L'histoire doit être douce, bienveillante et inviter à l'imagination. 
Utilise un ton adapté aux enfants de 3 à 8 ans. Format texte simple sans Markdown.`;

                const result = await model.generateContent(prompt);
                const response = await result.response;
                const text = response.text();

                return res.status(200).json({ success: true, text });
            } catch (error) {
                console.error("Erreur Gemini:", error);
                return res.status(500).json({ success: false, error: "Erreur lors de la génération de l'histoire." });
            }
        });
    }
);

// =============================================
// Cloud Function — subscribeNewsletter (reCAPTCHA)
// =============================================
exports.subscribeNewsletter = onRequest(
    { region: "europe-west1", invoker: "public", secrets: [recaptchaSecretKey] },
    (req, res) => {
        strictCors(req, res, async () => {
            if (req.method === 'OPTIONS') {
                return res.status(204).send('');
            }
            if (req.method !== "POST") {
                return res.status(405).json({ success: false, error: "Méthode non autorisée" });
            }

            try {
                const { email, firstName, childAge, parentStatus, consent, recaptchaToken } = req.body;

                // Validation basique
                if (!email || !consent || !recaptchaToken) {
                    return res.status(400).json({ success: false, error: "Données invalides ou incomplètes." });
                }

                // 1. Validation reCAPTCHA auprès de Google
                const recaptchaResponse = await fetch("https://www.google.com/recaptcha/api/siteverify", {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: `secret=${recaptchaSecretKey.value()}&response=${recaptchaToken}`
                });

                const recaptchaData = await recaptchaResponse.json();

                if (!recaptchaData.success || recaptchaData.score < 0.5) {
                    console.warn(`reCAPTCHA échoué pour l'email ${email}. Score: ${recaptchaData.score}`);
                    return res.status(403).json({ success: false, error: "Validation de sécurité échouée. Veuillez réessayer." });
                }

                // 2. Enregistrement dans Firestore
                const registrationData = {
                    email,
                    firstName: firstName || "",
                    childAge: childAge || "",
                    parentStatus: parentStatus || "",
                    consent,
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                    source: "newsletter_form",
                };

                await admin.firestore().collection("registrations").add(registrationData);

                return res.status(200).json({ success: true, message: "Inscription réussie." });
            } catch (error) {
                console.error("Erreur Newsletter:", error);
                return res.status(500).json({ success: false, error: "Une erreur est survenue lors de l'inscription." });
            }
        });
    }
);

// =============================================
// Cloud Function — onReviewCreated
// =============================================
// Déclenchée automatiquement dès qu'un nouveau document
// est créé dans la sous-collection : reviews/{productId}/items/{reviewId}
//
// Structure attendue d'un document d'avis :
//   rating     : number  (entier de 1 à 5)
//   comment    : string  (texte de l'avis)
//   authorId   : string  (UID Firebase de l'auteur)
//   createdAt  : Timestamp Firestore natif
//
// Ce qu'elle fait :
//   1. Lit tous les avis existants pour ce produit
//   2. Recalcule average_rating et total_count
//   3. Met à jour reviews_summary dans products/{productId}
//      via une transaction atomique (tout ou rien)
// =============================================
exports.onReviewCreated = onDocumentCreated(
    {
        // Écoute la création dans la sous-collection reviews de chaque produit
        document: "reviews/{productId}/items/{reviewId}",
        region: "europe-west1",
    },
    async (event) => {
        const snap = event.data;
        if (!snap) {
            console.warn("onReviewCreated: document vide, abandon.");
            return null;
        }

        // Récupérer l'ID du produit depuis le chemin du document
        const { productId } = event.params;

        // Vérifier que le nouvel avis contient une note valide (entre 1 et 5)
        const newReviewData = snap.data();
        if (
            typeof newReviewData.rating !== "number" ||
            newReviewData.rating < 1 ||
            newReviewData.rating > 5
        ) {
            console.error(
                `onReviewCreated: rating invalide pour le produit ${productId}:`,
                newReviewData.rating
            );
            return null;
        }

        const db = admin.firestore();
        // Référence vers tous les avis de ce produit
        const reviewsCollectionRef = db
            .collection("reviews")
            .doc(productId)
            .collection("items");
        // Référence vers le document produit à mettre à jour
        const productRef = db.collection("products").doc(productId);

        try {
            // Transaction Firestore : garantit que le calcul est atomique.
            // Si deux avis sont créés en même temps, Firestore recommence
            // automatiquement la transaction (jusqu'à 5 tentatives) pour éviter
            // les conditions de concurrence (race conditions).
            await db.runTransaction(async (transaction) => {
                // 1. Lire TOUS les avis existants pour ce produit dans la transaction
                const reviewsSnap = await transaction.get(reviewsCollectionRef);

                if (reviewsSnap.empty) {
                    // Cas de sécurité (normalement impossible car on vient de créer un avis)
                    console.warn(`onReviewCreated: aucun avis trouvé pour le produit ${productId}`);
                    return;
                }

                // 2. Compter le nombre total d'avis
                const total_count = reviewsSnap.size;

                // 3. Calculer la somme de toutes les notes
                let ratingSum = 0;
                reviewsSnap.forEach((doc) => {
                    const r = doc.data().rating;
                    if (typeof r === "number") {
                        ratingSum += r;
                    }
                });

                // 4. Calculer la moyenne (arrondie à 1 décimale, ex: 4.8)
                const average_rating = Math.round((ratingSum / total_count) * 10) / 10;

                console.log(
                    `onReviewCreated: produit ${productId} → ${total_count} avis, moyenne: ${average_rating}`
                );

                // 5. Mettre à jour reviews_summary dans le document produit
                transaction.update(productRef, {
                    "reviews_summary.average_rating": average_rating,
                    "reviews_summary.total_count": total_count,
                    // Met aussi à jour updated_at pour traçabilité
                    updated_at: admin.firestore.FieldValue.serverTimestamp(),
                });
            });

            console.log(
                `onReviewCreated: reviews_summary mis à jour avec succès pour le produit ${productId}`
            );
        } catch (error) {
            console.error(
                `onReviewCreated: erreur lors de la mise à jour du produit ${productId}:`,
                error
            );
        }

        return null;
    }
);
