const { onRequest } = require("firebase-functions/v2/https");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineString } = require("firebase-functions/params");
const admin = require("firebase-admin");
const functions = require("firebase-functions/v1");
const { BrevoClient } = require("@getbrevo/brevo");
const cors = require("cors")({ origin: true });

// Configuration Stripe via variable d'environnement
const stripeSecretKey = defineString("STRIPE_SECRET_KEY");

admin.initializeApp();

// =============================================
// Cloud Function — Création de session Stripe
// =============================================
// Reçoit les articles du panier en POST et crée
// une session Stripe Checkout hébergée. Redirige
// vers /success ou /checkout selon le résultat.
// =============================================
exports.createCheckoutSession = onRequest(
    { region: "europe-west1", invoker: "public" },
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
                const { items } = req.body;

                // Validation des articles reçus
                if (!items || !Array.isArray(items) || items.length === 0) {
                    return res.status(400).json({
                        success: false,
                        error: "Le panier est vide.",
                    });
                }

                // Initialiser Stripe avec la clé secrète
                const stripe = require("stripe")(stripeSecretKey.value());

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

// Configuration Brevo via variables d'environnement
const brevoApiKey = defineString("BREVO_API_KEY");
const brevoListId = defineString("BREVO_LIST_ID", { default: "7" });

/**
 * Cloud Function déclenchée lorsqu'un nouveau document est créé dans la collection "registrations"
 * Synchronise automatiquement le contact avec Brevo
 */
exports.syncToBrevo = onDocumentCreated("registrations/{docId}", async (event) => {
    const snap = event.data;
    if (!snap) {
        console.log("Pas de données dans l'événement");
        return null;
    }

    const data = snap.data();
    const email = data.email;
    const firstName = data.firstName || "";

    console.log(`Synchronisation Brevo pour: ${email}`);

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
            console.log(`Contact ${email} synchronisé avec Brevo`);
            // Mettre à jour le document pour indiquer la synchronisation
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
 * Ajoute l'utilisateur à la liste CLIENTS (ID: 9) sur Brevo
 */
exports.onUserCreated = functions.auth.user().onCreate(async (user) => {
    const email = user.email;
    const displayName = user.displayName || "";
    // On peut tenter de parser le prénom si displayName est "Prenom Nom"
    const firstName = displayName.split(' ')[0] || "";
    const lastName = displayName.split(' ').slice(1).join(' ') || "";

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
                    NOM: lastName
                },
                listIds: [9], // ID 9 = Liste Clients Compte
                updateEnabled: true
            })
        });

        if (response.ok) {
            console.log(`Utilisateur ${email} ajouté à la liste Brevo #9`);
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
exports.sendContactEmail = onRequest({ region: "europe-west1", invoker: "public" }, (req, res) => {
    cors(req, res, async () => {
        if (req.method !== 'POST') {
            return res.status(405).json({ success: false, error: "Méthode non autorisée" });
        }

        try {
            const { name, email, subject, message } = req.body;

            if (!name || !email || !subject || !message) {
                return res.status(400).json({ success: false, error: "Tous les champs sont requis." });
            }

            const brevo = new BrevoClient({ apiKey: brevoApiKey.value() });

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
