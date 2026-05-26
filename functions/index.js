const { onRequest } = require("firebase-functions/v2/https");
const { onDocumentCreated, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { defineString, defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const { auth } = require("firebase-functions/v1");
const SibApiV3Sdk = require("@getbrevo/brevo");
const cors = require("cors")({ origin: true });
const { GoogleGenerativeAI } = require("@google/generative-ai");

const strictCors = require("cors")({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        
        const allowedOrigins = [
            "https://my-naaya.com",
            "https://www.my-naaya.com",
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

// ── URL de base du site (ex: https://my-naaya.com) ──
// Configuré dans functions/.env ou Firebase App Hosting env
const SITE_BASE_URL = defineString("SITE_BASE_URL", { default: "https://my-naaya.com" });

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

let brevoContactsApiInstance = null;
function getBrevoContactsApi() {
    if (!brevoContactsApiInstance) {
        const defaultClient = SibApiV3Sdk.ApiClient.instance;
        const apiKey = defaultClient.authentications['api-key'];
        apiKey.apiKey = brevoApiKey.value();
        brevoContactsApiInstance = new SibApiV3Sdk.ContactsApi();
    }
    return brevoContactsApiInstance;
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
        // ✅ SÉCURITÉ : Utilisation de strictCors au lieu de cors({ origin: true })
        // Seuls my-naaya.com, les domaines Firebase et localhost sont autorisés.
        strictCors(req, res, async () => {
            // Seules les requêtes POST sont acceptées
            if (req.method !== "POST") {
                return res.status(405).json({
                    success: false,
                    error: "Méthode non autorisée",
                });
            }

            try {
                const { items, newsletter, firebaseUID } = req.body;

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

                // Variables pour Stripe


                // Créer la session Stripe Checkout
                // Les URLs de redirection utilisent une variable d'environnement
                // pour éviter les URLs hardcodées et faciliter les tests/déploiements.
                const siteBaseUrl = SITE_BASE_URL.value();
                const sessionParams = {
                    payment_method_types: ["card", "klarna"],
                    line_items: lineItems,
                    mode: "payment",
                    // ✅ URL configurable via variable SITE_BASE_URL
                    success_url: `${siteBaseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
                    // URL en cas d'annulation (retour au checkout)
                    cancel_url: `${siteBaseUrl}/checkout`,
                    locale: "fr",
                    metadata: {
                         newsletter: newsletter ? 'true' : 'false',
                    }
                };

                // Ajout du lien déterministe Firebase <-> Stripe
                if (firebaseUID) {
                    sessionParams.client_reference_id = firebaseUID;
                    sessionParams.metadata.firebaseUID = firebaseUID;
                }

                const session = await stripe.checkout.sessions.create(sessionParams);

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
// Cloud Function — Récupération d'une session Stripe
// =============================================
// Permet à la page /success de vérifier que le paiement
// est bien confirmé ("paid") par Stripe, et de récupérer
// les informations minimales à afficher au client.
//
// 🔒 SÉCURITÉ :
// - Ne renvoie jamais de données de carte bancaire
// - Ne renvoie que les champs utiles pour l'affichage
// - Le session_id est opaque : impossible de deviner
// =============================================
exports.getCheckoutSession = onRequest(
    { region: "europe-west1", invoker: "public", secrets: [stripeSecretKey] },
    (req, res) => {
        strictCors(req, res, async () => {
            if (req.method !== "POST") {
                return res.status(405).json({ success: false, error: "Méthode non autorisée" });
            }

            const { sessionId } = req.body;

            // Validation basique du format de l'ID (cs_test_... ou cs_live_...)
            if (!sessionId || typeof sessionId !== "string" || !sessionId.startsWith("cs_")) {
                return res.status(400).json({
                    success: false,
                    error: "ID de session invalide.",
                });
            }

            try {
                const stripe = getStripe();

                // Récupère la session Stripe (avec les détails du client)
                const session = await stripe.checkout.sessions.retrieve(sessionId, {
                    expand: ["customer_details"],
                });

                // Ne renvoie que les informations utiles pour l'affichage
                // Jamais les informations de carte bancaire
                return res.status(200).json({
                    success: true,
                    session: {
                        sessionId: session.id,
                        amountTotal: session.amount_total,       // En centimes (ex: 6999 = 69,99€)
                        currency: session.currency,              // "eur"
                        customerEmail: session.customer_details?.email || session.customer_email,
                        paymentStatus: session.payment_status,   // "paid" | "unpaid"
                        status: session.status,                  // "complete" | "expired" | "open"
                    },
                });
            } catch (error) {
                console.error("Erreur getCheckoutSession:", error);
                return res.status(500).json({
                    success: false,
                    error: "Impossible de récupérer les informations de commande.",
                });
            }
        });
    }
);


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

        const db = admin.firestore();

        // ── Vérification d'idempotence ──
        // On s'assure de ne pas traiter le même événement plusieurs fois (doublons Stripe)
        const eventId = event.id;
        const eventRef = db.collection("stripe_events").doc(eventId);
        const eventDoc = await eventRef.get();
        
        if (eventDoc.exists) {
            console.log(`Webhook: Événement ${eventId} déjà traité. Ignoré.`);
            return res.status(200).json({ received: true });
        }
        
        // Enregistre l'événement pour marquer comme traité
        await eventRef.set({
            processedAt: admin.firestore.FieldValue.serverTimestamp(),
            type: event.type
        });

        // ── ⚡ OPTIMISATION: Early Return ──
        const allowedEvents = [
            "checkout.session.completed",
            "customer.subscription.created",
            "customer.subscription.updated",
            "customer.subscription.deleted"
        ];

        if (!allowedEvents.includes(event.type)) {
            return res.status(200).json({ received: true });
        }

        // ── Identification de l'utilisateur (Rattachement) ──
        const dataObj = event.data.object;
        
        // La stratégie de rattachement suit un ordre de priorité
        // 1. firebaseUID via client_reference_id ou metadata
        let firebaseUID = dataObj.client_reference_id || (dataObj.metadata && dataObj.metadata.firebaseUID);
        
        // Si c'est un événement de souscription, on vérifie aussi les metadata de la souscription
        if (!firebaseUID && event.type.startsWith("customer.subscription")) {
            // Pour un abonnement, Stripe transmet parfois le firebaseUID via un metadata custom
            firebaseUID = dataObj.metadata?.firebaseUID;
        }

        let stripeCustomerId = dataObj.customer;
        // customer_email est pour checkout session, customer_details.email aussi
        let customerEmail = dataObj.customer_details?.email || dataObj.customer_email || dataObj.email;
        
        let uid = null;

        // Étape 1 : Rattachement déterministe via firebaseUID
        if (firebaseUID) {
            try {
                const userRecord = await admin.auth().getUser(firebaseUID);
                uid = userRecord.uid;
                console.log(`Webhook: Rattachement réussi via firebaseUID pour ${uid}`);
            } catch (err) {
                console.warn(`Webhook: firebaseUID ${firebaseUID} non trouvé dans Auth.`);
            }
        }

        // Étape 2 : Rattachement via stripeCustomerId (si on a déjà un customer id en base)
        if (!uid && stripeCustomerId) {
            // Recherche dans user.subscription.stripeCustomerId
            const usersSnapshot = await db.collection("users")
                .where("subscription.stripeCustomerId", "==", stripeCustomerId)
                .limit(1)
                .get();
            
            if (!usersSnapshot.empty) {
                uid = usersSnapshot.docs[0].id;
                console.log(`Webhook: Rattachement réussi via stripeCustomerId pour ${uid}`);
            } else {
                 // Fallback legacy (si enregistré directement à la racine)
                 const legacySnapshot = await db.collection("users")
                     .where("stripeCustomerId", "==", stripeCustomerId)
                     .limit(1)
                     .get();
                 if (!legacySnapshot.empty) {
                     uid = legacySnapshot.docs[0].id;
                     console.log(`Webhook: Rattachement réussi via stripeCustomerId (legacy) pour ${uid}`);
                 }
            }
        }

        // Étape 3 : Rattachement de secours via l'email
        if (!uid && customerEmail) {
            try {
                const userRecord = await admin.auth().getUserByEmail(customerEmail);
                uid = userRecord.uid;
                console.log(`Webhook: Rattachement réussi (secours) via Email pour ${uid}`);
            } catch (err) {
                // Not found
            }
        }

        // ── Logique de traitement par type d'événement ──
        if (event.type === "checkout.session.completed") {
            const session = event.data.object;
            // Si on ne trouve pas l'UID, c'est peut-être un invité (guest)
            if (!uid && customerEmail) {
                console.log(`Webhook (Session): Achat invité détecté pour ${customerEmail}. Enregistrement dans /guest_orders.`);
                await db.collection("guest_orders").add({
                    email: customerEmail,
                    stripeCustomerId: stripeCustomerId || null,
                    stripeSessionId: session.id,
                    amount: session.amount_total,
                    currency: session.currency,
                    createdAt: admin.firestore.FieldValue.serverTimestamp(),
                });
            } else if (uid) {
                // Utilisateur trouvé, on met à jour son statut
                await db.collection("users").doc(uid).set({
                    isPremium: true,
                    stripeCustomerId: stripeCustomerId || null,
                    premiumSince: admin.firestore.FieldValue.serverTimestamp(),
                }, { merge: true });
                console.log(`Webhook (Session): Utilisateur ${uid} mis à jour (isPremium=true).`);
            }

            // Sync avec Brevo (même logique que l'existant)
            if (customerEmail) {
                try {
                    const brevoAttributes = {
                        PLAN_STATUS: "premium",
                        TAGS: "client_premium"
                    };
                    if (session.metadata && session.metadata.newsletter === "true") {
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
                        console.log(`Webhook (Brevo): Contact ${customerEmail} mis à jour.`);
                    }
                } catch (err) {
                    console.error("Webhook: Erreur lors de la sync Brevo:", err);
                }
            }
        } else if (event.type.startsWith("customer.subscription")) {
            // Traitement d'un abonnement
            const subscription = event.data.object;
            
            if (uid) {
                // Construit l'objet d'abonnement pour Firestore (le bloc 'subscription')
                const isActive = subscription.status === "active" || subscription.status === "trialing";
                const priceItem = subscription.items?.data?.[0]?.price;
                
                const subscriptionData = {
                    stripeSubscriptionId: subscription.id,
                    stripeCustomerId: subscription.customer,
                    status: subscription.status,
                    isActive: isActive,
                    stripePriceId: priceItem?.id || null,
                    stripeProductId: priceItem?.product || null,
                    amount: priceItem?.unit_amount || 0,
                    currency: priceItem?.currency || "eur",
                    interval: priceItem?.recurring?.interval || null,
                    cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
                    currentPeriodStart: new Date(subscription.current_period_start * 1000),
                    currentPeriodEnd: new Date(subscription.current_period_end * 1000),
                    updatedAt: admin.firestore.FieldValue.serverTimestamp()
                };

                // Mise à jour de l'utilisateur avec ce bloc
                // On met également à jour isPremium si on maintient ce champ.
                await db.collection("users").doc(uid).set({
                    isPremium: isActive,
                    subscription: subscriptionData,
                }, { merge: true });

                console.log(`Webhook (Abonnement): Utilisateur ${uid} mis à jour avec le nouvel abonnement (${subscription.status}).`);
            } else {
                console.warn(`Webhook (Abonnement): Aucun utilisateur trouvé pour le client Stripe ${stripeCustomerId}.`);
            }
        }

        // Confirmer la réception à Stripe
        return res.status(200).json({ received: true });
    }
);

// ── Configuration Brevo centralisée ──
// Toutes les constantes Brevo (listes, templates) viennent de config/brevo.js
const { brevoListId, brevoListNewsletterId } = require("./config/brevo.js");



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

                // 1. Vérification de la configuration reCAPTCHA
                const secret = recaptchaSecretKey.value();
                if (!secret) {
                    console.error("ERREUR CRITIQUE: RECAPTCHA_SECRET_KEY est manquante dans Secret Manager.");
                    return res.status(500).json({ success: false, error: "Erreur de configuration serveur." });
                }

                // 2. Validation reCAPTCHA auprès de Google
                const recaptchaResponse = await fetch("https://www.google.com/recaptcha/api/siteverify", {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: `secret=${secret}&response=${recaptchaToken}`
                });

                const recaptchaData = await recaptchaResponse.json();

                if (!recaptchaData.success || (recaptchaData.score !== undefined && recaptchaData.score < 0.5)) {
                    console.warn(`[Newsletter] reCAPTCHA échoué pour ${email}. 
                        Success: ${recaptchaData.success}, 
                        Score: ${recaptchaData.score}, 
                        Errors: ${JSON.stringify(recaptchaData['error-codes'] || [])},
                        Hostname: ${recaptchaData.hostname},
                        Full Response: ${JSON.stringify(recaptchaData)}`);
                    
                    return res.status(403).json({ 
                        success: false, 
                        error: "Validation de sécurité échouée. Veuillez réessayer.",
                        details: process.env.FUNCTIONS_EMULATOR ? recaptchaData : undefined
                    });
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

/**
 * Cloud Function déclenchée lors de la création ou modification d'un profil utilisateur
 * Synchronise automatiquement le contact avec Brevo via le SDK officiel.
 */
exports.syncUserWithBrevo = onDocumentWritten(
    { 
        document: "users/{userId}", 
        secrets: [brevoApiKey],
        region: "europe-west1" 
    },
    async (event) => {
        const userId = event.params.userId;
        console.log(`[BrevoSync] Début de synchronisation pour l'utilisateur: ${userId}`);

        const beforeData = event.data.before.exists ? event.data.before.data() : null;
        const afterData = event.data.after.exists ? event.data.after.data() : null;

        // Si le document est supprimé, on ne fait rien
        if (!afterData) {
            console.log(`[BrevoSync] Document supprimé pour ${userId}. Fin.`);
            return null;
        }

        // On vérifie si les champs pertinents pour Brevo ont changé
        const relevantFieldsChanged = !beforeData ||
            beforeData.email !== afterData.email ||
            beforeData.firstName !== afterData.firstName ||
            beforeData.lastName !== afterData.lastName ||
            beforeData.newsletter !== afterData.newsletter ||
            beforeData.phoneNumber !== afterData.phoneNumber ||
            JSON.stringify(beforeData.activeSubscriptions) !== JSON.stringify(afterData.activeSubscriptions);

        if (!relevantFieldsChanged) {
            console.log(`[BrevoSync] Aucun changement pertinent détecté pour ${userId}.`);
            return null;
        }

        const email = afterData.email;
        if (!email) {
            console.warn(`[BrevoSync] Email manquant pour l'utilisateur ${userId}.`);
            return null;
        }

        try {
            const apiInstance = getBrevoContactsApi();
            
            // Préparation des attributs (doivent correspondre aux clés dans Brevo)
            // Note: PRENOM, NOM, SMS, OPT_IN, SUBSCRIBED sont les clés cibles
            const attributes = {};
            if (afterData.firstName) attributes.PRENOM = afterData.firstName;
            if (afterData.lastName) attributes.NOM = afterData.lastName;
            if (afterData.newsletter !== undefined) attributes.OPT_IN = afterData.newsletter;
            if (afterData.phoneNumber) attributes.SMS = afterData.phoneNumber;
            
            // SUBSCRIBED: vrai si l'utilisateur a au moins un abonnement actif
            attributes.SUBSCRIBED = Array.isArray(afterData.activeSubscriptions) && afterData.activeSubscriptions.length > 0;

            console.log(`[BrevoSync] Tentative de synchro pour ${email}...`);
            console.log(`[BrevoSync] Attributs envoyés:`, JSON.stringify(attributes));
            console.log(`[BrevoSync] Liste ID cible: ${brevoListId.value()}`);

            // Objet de contact pour Brevo
            const createContact = new SibApiV3Sdk.CreateContact();
            createContact.email = email;
            createContact.attributes = attributes;
            createContact.listIds = [parseInt(brevoListId.value())];
            createContact.updateEnabled = true; // Gère création ET mise à jour

            // Appel API
            await apiInstance.createContact(createContact);

            console.log(`[BrevoSync] ✅ SUCCÈS: Utilisateur ${email} synchronisé avec Brevo.`);
            
        } catch (error) {
            // Log d'erreur détaillé pour le débogage
            let errorDetail = error.message;
            if (error.response && error.response.body) {
                errorDetail = JSON.stringify(error.response.body);
            }
            console.error(`[BrevoSync] ❌ ERREUR API Brevo pour ${email}:`, errorDetail);
            
            // Si l'erreur est "Contact already exists" (code 400), updateEnabled devrait l'avoir géré,
            // mais on logue quand même le détail pour comprendre.
        }

        return null;
    }
);
