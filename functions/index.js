const { onRequest } = require("firebase-functions/v2/https");
const { onDocumentCreated, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { defineString, defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const { auth } = require("firebase-functions/v1");
const SibApiV3Sdk = require("@getbrevo/brevo");
const cors = require("cors")({ origin: true });
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { processOrderConfirmationEmail } = require("./utils/orderEmail");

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

// ── Catalogue certifié serveur (Produits officiels naaya & réservations) ──
// Garantit la reconnaissance immédiate et la certification stricte du prix serveur
// même si la réplication Firestore n'a pas encore été synchronisée.
const CERTIFIED_SERVER_PRODUCTS = {
    "acompte-boite-naaya": {
        name: "Acompte réservation - La boîte à histoires naaya (30 €)",
        price: 30.00,
        main_image: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54",
        slug: "acompte-boite-naaya",
    },
};

// ── Grille tarifaire de livraison par pays (CGV Art. 4 et 7) ──
const EU_COUNTRY_CODES = [
    "BE", "LU", "DE", "ES", "IT", "NL", "PT", "AT", "IE", "GR",
    "FI", "SE", "DK", "PL", "CZ", "SK", "HU", "RO", "BG", "HR",
    "SI", "EE", "LV", "LT", "CY", "MT"
];

function calculateShippingFeeForCountry(countryCode) {
    const raw = (countryCode || "FR").toUpperCase().trim();
    if (raw === "FR" || raw === "MC") {
        return { countryCode: raw, fee: 4.90, feeCents: 490, label: "France métropolitaine (4,90 €)" };
    }
    if (EU_COUNTRY_CODES.includes(raw)) {
        return { countryCode: raw, fee: 12.60, feeCents: 1260, label: `Union Européenne - ${raw} (12,60 €)` };
    }
    return { countryCode: raw, fee: 14.90, feeCents: 1490, label: `International - ${raw} (14,90 €)` };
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
                const { items, newsletter, firebaseUID, email } = req.body;

                // Validation des articles reçus
                if (!items || !Array.isArray(items) || items.length === 0) {
                    return res.status(400).json({
                        success: false,
                        error: "Le panier est vide.",
                    });
                }

                // ── Validation Panier Mixte (Acompte Réservation) ──
                // Selon le document de cadrage et les CGV (Art. 5), la réservation industrielle avec acompte (30 €)
                // engage un cycle de fabrication et un solde manuel différé. Elle ne peut être combinée dans le même
                // panier avec d'autres articles à expédition immédiate.
                const hasDepositItem = items.some(it => it.id === "acompte-boite-naaya");
                const hasOtherItems = items.some(it => it.id !== "acompte-boite-naaya");

                if (hasDepositItem && hasOtherItems) {
                    return res.status(400).json({
                        success: false,
                        error: "La réservation avec acompte (30 €) ne peut pas être combinée avec d'autres articles. Veuillez finaliser votre réservation séparément.",
                    });
                }

                // Utiliser l'instance globale de Stripe (cached)
                const stripe = getStripe();

                // Convertir les articles du panier en "line_items" Stripe sécurisés
                // Pour éviter les fraudes, nous récupérons les prix réels depuis Firestore
                // en utilisant l'ID (ou le slug) de l'article fourni par le client.
                const lineItems = [];
                let subtotal = 0;
                const db = admin.firestore();

                // 1. Validate items and prepare references
                const docRefs = [];
                for (const item of items) {
                    if (!item.id) {
                        return res.status(400).json({
                            success: false,
                            error: "Identifiant de produit manquant dans le panier.",
                        });
                    }
                    const lookupId = item.id.startsWith("boite-naaya") ? "boite-histoire-naaya" : item.id;
                    docRefs.push(db.collection("products").doc(lookupId));
                }

                const productDataMap = new Map();
                const missingSlugs = [];

                // 2. Fetch all products by document ID in one batch (only if we have items)
                if (docRefs.length > 0) {
                    const docSnapshots = await db.getAll(...docRefs);

                    docSnapshots.forEach((snap, index) => {
                        const itemId = items[index].id;
                        if (snap.exists) {
                            productDataMap.set(itemId, snap.data());
                        } else if (CERTIFIED_SERVER_PRODUCTS[itemId]) {
                            productDataMap.set(itemId, CERTIFIED_SERVER_PRODUCTS[itemId]);
                        } else {
                            missingSlugs.push(itemId);
                        }
                    });
                }

                // 3. Fallback: fetch missing products or stories by slug or ID in chunks of 30
                if (missingSlugs.length > 0) {
                    const uniqueMissingSlugs = [...new Set(missingSlugs)];
                    const chunks = [];
                    for (let i = 0; i < uniqueMissingSlugs.length; i += 30) {
                        chunks.push(uniqueMissingSlugs.slice(i, i + 30));
                    }

                    await Promise.all(chunks.map(async (chunk) => {
                        // 3.1 Chercher dans products par slug
                        const productsQuery = await db.collection("products")
                            .where("slug", "in", chunk)
                            .get();

                        productsQuery.forEach(doc => {
                            const data = doc.data();
                            if (data.slug) {
                                productDataMap.set(data.slug, data);
                            }
                            productDataMap.set(doc.id, data);
                        });

                        // 3.2 Chercher dans storyTemplates (modèles d'histoires audio)
                        const templatesQuery = await db.collection("storyTemplates")
                            .where("slug", "in", chunk)
                            .get();

                        templatesQuery.forEach(doc => {
                            const data = doc.data();
                            const normalized = {
                                name: data.title || data.titre || data.name,
                                price: data.price ?? data.prix,
                                main_image: data.coverImage || data.cover_image || data.image_url,
                                slug: data.slug || doc.id,
                            };
                            if (data.slug) productDataMap.set(data.slug, normalized);
                            productDataMap.set(doc.id, normalized);
                        });

                        // 3.3 Chercher dans audios (catalogue audio)
                        const audiosQuery = await db.collection("audios")
                            .where("slug", "in", chunk)
                            .get();

                        audiosQuery.forEach(doc => {
                            const data = doc.data();
                            const normalized = {
                                name: data.title || data.titre || data.name,
                                price: data.price ?? data.prix,
                                main_image: data.cover_image || data.image_url || data.coverImage,
                                slug: data.slug || doc.id,
                            };
                            if (data.slug) productDataMap.set(data.slug, normalized);
                            productDataMap.set(doc.id, normalized);
                        });
                    }));

                    // 3.4 Récupération directe par Document ID dans storyTemplates et audios
                    const stillMissing = uniqueMissingSlugs.filter(id => !productDataMap.has(id));
                    if (stillMissing.length > 0) {
                        const templateRefs = stillMissing.map(id => db.collection("storyTemplates").doc(id));
                        const templateSnaps = await db.getAll(...templateRefs);
                        templateSnaps.forEach((snap, idx) => {
                            if (snap.exists) {
                                const data = snap.data();
                                const id = stillMissing[idx];
                                const normalized = {
                                    name: data.title || data.titre || data.name,
                                    price: data.price ?? data.prix,
                                    main_image: data.coverImage || data.cover_image || data.image_url,
                                    slug: data.slug || snap.id,
                                };
                                productDataMap.set(id, normalized);
                                if (data.slug) productDataMap.set(data.slug, normalized);
                            }
                        });

                        const audioMissing = stillMissing.filter(id => !productDataMap.has(id));
                        if (audioMissing.length > 0) {
                            const audioRefs = audioMissing.map(id => db.collection("audios").doc(id));
                            const audioSnaps = await db.getAll(...audioRefs);
                            audioSnaps.forEach((snap, idx) => {
                                if (snap.exists) {
                                    const data = snap.data();
                                    const id = audioMissing[idx];
                                    const normalized = {
                                        name: data.title || data.titre || data.name,
                                        price: data.price ?? data.prix,
                                        main_image: data.cover_image || data.image_url || data.coverImage,
                                        slug: data.slug || snap.id,
                                    };
                                    productDataMap.set(id, normalized);
                                    if (data.slug) productDataMap.set(data.slug, normalized);
                                }
                            });
                        }
                    }
                }

                // 3.5 Catalogue certifié serveur de secours
                // Sécurise la reconnaissance immédiate des produits de réservation officiels
                for (const item of items) {
                    if (!productDataMap.has(item.id) && CERTIFIED_SERVER_PRODUCTS[item.id]) {
                        productDataMap.set(item.id, CERTIFIED_SERVER_PRODUCTS[item.id]);
                    }
                }

                // 4. Build line items with fetched product data
                for (const item of items) {
                    const productData = productDataMap.get(item.id);

                    if (!productData) {
                        return res.status(404).json({
                            success: false,
                            error: `Le produit "${item.name || item.id}" n'existe pas dans le catalogue.`,
                        });
                    }

                    const realPrice = productData.price;
                    if (typeof realPrice !== "number" || realPrice <= 0) {
                        return res.status(400).json({
                            success: false,
                            error: `Le prix du produit "${productData.name || item.id}" est invalide dans la base de données.`,
                        });
                    }

                    // Contrôle de disponibilité des stocks (si le stock est géré numériquement)
                    if (typeof productData.stock === "number" && productData.stock < item.quantity) {
                        return res.status(409).json({
                            success: false,
                            error: `Stock insuffisant pour "${productData.name || item.id}" (quantité restante : ${productData.stock}).`,
                        });
                    }

                    lineItems.push({
                        price_data: {
                            currency: "eur",
                            product_data: {
                                name: productData.name || "Produit naaya",
                                // Image certifiée du produit en base
                                ...(productData.main_image && { images: [productData.main_image] }),
                            },
                            // Stripe attend le prix en centimes (ex: 69.99€ → 6999)
                            unit_amount: Math.round(realPrice * 100),
                        },
                        quantity: item.quantity,
                    });

                    subtotal += realPrice * item.quantity;
                }

                // Configuration dynamique des frais de livraison selon les CGV (Art. 4 et 7)
                // Grille officielle : FR métropolitaine & MC (4,90 €), UE (12,60 €), International (14,90 €)
                // Offerte en France métropolitaine dès 80 € d'achats. Acompte reporté au solde (0 € immédiat).
                const isDepositOnly = hasDepositItem && !hasOtherItems;
                const isFreeShippingFR = subtotal >= 80;

                const shippingOptions = isDepositOnly ? [
                    {
                        shipping_rate_data: {
                            type: 'fixed_amount',
                            fixed_amount: { amount: 0, currency: 'eur' },
                            display_name: 'Livraison précommande (reportée au solde de 39,99 €)',
                        },
                    }
                ] : [
                    {
                        shipping_rate_data: {
                            type: 'fixed_amount',
                            fixed_amount: { amount: isFreeShippingFR ? 0 : 490, currency: 'eur' },
                            display_name: isFreeShippingFR ? 'Livraison standard offerte (France & Monaco)' : 'Livraison standard France & Monaco',
                            delivery_estimate: {
                                minimum: { unit: 'business_day', value: 3 },
                                maximum: { unit: 'business_day', value: 5 },
                            },
                        },
                    },
                    {
                        shipping_rate_data: {
                            type: 'fixed_amount',
                            fixed_amount: { amount: 1260, currency: 'eur' },
                            display_name: 'Livraison standard Union Européenne (BE, LU, DE, ES...)',
                            delivery_estimate: {
                                minimum: { unit: 'business_day', value: 4 },
                                maximum: { unit: 'business_day', value: 7 },
                            },
                        },
                    },
                    {
                        shipping_rate_data: {
                            type: 'fixed_amount',
                            fixed_amount: { amount: 1490, currency: 'eur' },
                            display_name: 'Livraison internationale (Suisse, Canada...)',
                            delivery_estimate: {
                                minimum: { unit: 'business_day', value: 5 },
                                maximum: { unit: 'business_day', value: 10 },
                            },
                        },
                    },
                ];

                // Créer la session Stripe Checkout
                // Les URLs de redirection utilisent une variable d'environnement
                // pour éviter les URLs hardcodées et faciliter les tests/déploiements.
                const siteBaseUrl = SITE_BASE_URL.value();
                const sessionParams = {
                    // payment_method_types est supprimé pour laisser Stripe gérer
                    // dynamiquement les moyens de paiement activés depuis le Dashboard.
                    line_items: lineItems,
                    shipping_options: shippingOptions,
                    mode: "payment",
                    // ✅ URL configurable via variable SITE_BASE_URL
                    success_url: `${siteBaseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
                    // URL en cas d'annulation (retour au checkout)
                    cancel_url: `${siteBaseUrl}/checkout`,
                    locale: "fr",
                    shipping_address_collection: {
                        allowed_countries: ["FR", "MC", "BE", "LU", "DE", "ES", "IT", "NL", "PT", "CH", "CA"],
                    },
                    phone_number_collection: {
                        enabled: true,
                    },
                    // Pré-remplir l'adresse e-mail si connectée ou saisie
                    ...(email && { customer_email: email }),
                    metadata: {
                        newsletter: newsletter ? 'true' : 'false',
                        ...(isDepositOnly && {
                            isReservation: 'true',
                            reservationType: 'deposit',
                            depositAmount: '30.00',
                            balanceDue: '39.99',
                            shippingFeeDue: '4.90',
                            totalBalanceDue: '44.89',
                        }),
                    }
                };

                // Ajout de la personnalisation dans les métadonnées Stripe si présente
                const customizedItem = items.find(it => it.customization && it.customization.childName);
                const customStory = customizedItem ? customizedItem.customization : null;
                if (customStory) {
                    sessionParams.metadata.hasCustomStory = 'true';
                    if (customStory.childName) sessionParams.metadata.childName = String(customStory.childName).slice(0, 50);
                    if (customStory.storyTitle) sessionParams.metadata.storyTitle = String(customStory.storyTitle).slice(0, 100);
                    if (customStory.culture) sessionParams.metadata.culture = String(customStory.culture).slice(0, 50);
                    if (customStory.theme) sessionParams.metadata.theme = String(customStory.theme).slice(0, 50);
                }

                // Ajout du lien déterministe Firebase <-> Stripe
                if (firebaseUID) {
                    sessionParams.client_reference_id = firebaseUID;
                    sessionParams.metadata.firebaseUID = firebaseUID;
                }

                const session = await stripe.checkout.sessions.create(sessionParams);

                // Sauvegarde sécurisée côté serveur pour que le webhook dispose des détails vérifiés
                try {
                    await db.collection("pending_checkouts").doc(session.id).set({
                        sessionId: session.id,
                        customerEmail: email || null,
                        firebaseUID: firebaseUID || null,
                        items: items.map(it => ({
                            id: it.id,
                            name: productDataMap.get(it.id)?.name || it.name || "Article",
                            price: productDataMap.get(it.id)?.price || it.price || 0,
                            quantity: it.quantity || 1,
                            customization: it.customization || null,
                        })),
                        customStory: customStory || null,
                        isReservation: isDepositOnly,
                        ...(isDepositOnly && {
                            reservationType: 'deposit',
                            depositAmount: 30.00,
                            balanceDue: 39.99,
                            shippingFeeDue: 4.90,
                            totalBalanceDue: 44.89,
                        }),
                        createdAt: admin.firestore.FieldValue.serverTimestamp(),
                    });
                } catch (pendingErr) {
                    console.warn("[createCheckoutSession] Sauvegarde pending_checkouts omise:", pendingErr.message);
                }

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
// Logique métier pure de création/régénération de session de solde
// Permet la testabilité unitaire et l'exécution robuste dans la Cloud Function
// =============================================
async function handleCreateBalanceSessionLogic({ orderId, country, customerEmail, db, stripe, siteBaseUrl }) {
    if (!orderId) {
        return { statusCode: 400, body: { success: false, error: "Identifiant de commande manquant." } };
    }

    const orderDoc = await db.collection("orders").doc(orderId).get();
    if (!orderDoc.exists) {
        return { statusCode: 404, body: { success: false, error: "Commande introuvable." } };
    }

    const orderData = orderDoc.data();
    if (orderData.status !== "deposit_paid" && !orderData.isReservation) {
        return {
            statusCode: 400,
            body: {
                success: false,
                error: "Cette commande n'est pas une réservation en attente de solde.",
            },
        };
    }

    // Si la commande est déjà marquée payée en base
    if (orderData.balanceStatus === "paid" || orderData.status === "paid") {
        return {
            statusCode: 409,
            body: {
                success: false,
                code: "ORDER_ALREADY_PAID",
                error: "Le solde de cette commande est déjà réglé.",
                sessionId: orderData.balanceSessionId,
            },
        };
    }

    const destCountry = country || orderData.shippingAddress?.country || orderData.shipping_address?.country || "FR";
    const shipping = calculateShippingFeeForCountry(destCountry);
    const productBalance = 39.99;
    const totalBalance = Math.round((productBalance + shipping.fee) * 100) / 100;

    // ── Inspection et expiration sécurisée de l'ancienne session Stripe ──
    if (orderData.balanceSessionId) {
        let oldSession;
        try {
            oldSession = await stripe.checkout.sessions.retrieve(orderData.balanceSessionId);
        } catch (retrieveErr) {
            console.error(`[createBalanceSession] Erreur lors de la récupération de l'ancienne session ${orderData.balanceSessionId}:`, retrieveErr);
            // Échoue de façon sûre : état incertain, on n'émet pas de nouveau lien
            return {
                statusCode: 502,
                body: {
                    success: false,
                    code: "PREVIOUS_SESSION_STATE_UNCERTAIN",
                    error: `Impossible de vérifier l'état de l'ancienne session Stripe (${orderData.balanceSessionId}) : ${retrieveErr.message}. Aucun nouveau lien n'a été créé par sécurité.`,
                    sessionId: orderData.balanceSessionId,
                },
            };
        }

        if (!oldSession || typeof oldSession !== "object") {
            return {
                statusCode: 502,
                body: {
                    success: false,
                    code: "PREVIOUS_SESSION_STATE_UNCERTAIN",
                    error: "Données invalides reçues pour l'ancienne session Stripe. Aucun nouveau lien n'a été créé par sécurité.",
                    sessionId: orderData.balanceSessionId,
                },
            };
        }

        const isPaid = oldSession.payment_status === "paid" || oldSession.status === "complete";
        if (isPaid) {
            console.warn(`[createBalanceSession] L'ancienne session ${orderData.balanceSessionId} est DÉJÀ PAYÉE (status: ${oldSession.status}, payment_status: ${oldSession.payment_status}).`);
            return {
                statusCode: 409,
                body: {
                    success: false,
                    code: "SESSION_ALREADY_PAID",
                    error: "L'ancienne session de paiement du solde a déjà été réglée par le client. Aucun nouveau lien n'a été créé pour éviter un double paiement. Veuillez réconcilier la commande.",
                    sessionId: orderData.balanceSessionId,
                    sessionStatus: oldSession.status,
                    paymentStatus: oldSession.payment_status,
                    amountPaid: oldSession.amount_total,
                    paymentIntentId: oldSession.payment_intent,
                },
            };
        }

        if (oldSession.status === "open") {
            // Tentative d'expiration de la session encore ouverte
            try {
                const expiredSession = await stripe.checkout.sessions.expire(orderData.balanceSessionId);
                if (!expiredSession || expiredSession.status !== "expired") {
                    console.error(`[createBalanceSession] L'expiration n'a pas mis la session en statut expired: ${expiredSession?.status}`);
                    return {
                        statusCode: 502,
                        body: {
                            success: false,
                            code: "PREVIOUS_SESSION_NOT_EXPIRED",
                            error: `La session Stripe précédente n'a pas pu être clôturée avec certitude (statut: ${expiredSession?.status}). Aucun nouveau lien n'a été créé.`,
                            sessionId: orderData.balanceSessionId,
                        },
                    };
                }
                console.log(`[createBalanceSession] Ancienne session Stripe expirée avec succès: ${orderData.balanceSessionId}`);
            } catch (expireErr) {
                console.error(`[createBalanceSession] Échec lors de la tentative d'expiration de la session ${orderData.balanceSessionId}:`, expireErr);
                // Ne pas masquer l'erreur d'expiration sans vérifier l'état réel de la session
                let verifySession;
                try {
                    verifySession = await stripe.checkout.sessions.retrieve(orderData.balanceSessionId);
                } catch (verifyErr) {
                    return {
                        statusCode: 502,
                        body: {
                            success: false,
                            code: "PREVIOUS_SESSION_STATE_UNCERTAIN",
                            error: `Échec de l'expiration et impossible de vérifier le statut de la session: ${expireErr.message}. Aucun nouveau lien n'a été créé.`,
                            sessionId: orderData.balanceSessionId,
                        },
                    };
                }

                if (verifySession.payment_status === "paid" || verifySession.status === "complete") {
                    return {
                        statusCode: 409,
                        body: {
                            success: false,
                            code: "SESSION_ALREADY_PAID",
                            error: "L'ancienne session a été réglée pendant la tentative d'expiration. Aucun nouveau lien n'a été généré. Veuillez réconcilier la commande.",
                            sessionId: orderData.balanceSessionId,
                            sessionStatus: verifySession.status,
                            paymentStatus: verifySession.payment_status,
                        },
                    };
                }

                if (verifySession.status !== "expired") {
                    return {
                        statusCode: 502,
                        body: {
                            success: false,
                            code: "PREVIOUS_SESSION_NOT_EXPIRED",
                            error: `Impossible de confirmer l'invalidation de l'ancienne session Stripe (statut actuel: ${verifySession.status}). Aucun nouveau lien n'a été créé.`,
                            sessionId: orderData.balanceSessionId,
                        },
                    };
                }
            }
        } else if (oldSession.status === "expired") {
            console.log(`[createBalanceSession] L'ancienne session ${orderData.balanceSessionId} est déjà expirée.`);
        } else {
            console.error(`[createBalanceSession] Statut inattendu pour l'ancienne session ${orderData.balanceSessionId}: ${oldSession.status}`);
            return {
                statusCode: 502,
                body: {
                    success: false,
                    code: "PREVIOUS_SESSION_STATE_UNCERTAIN",
                    error: `Statut inattendu pour l'ancienne session Stripe (${oldSession.status}). Aucun nouveau lien n'a été créé par sécurité.`,
                    sessionId: orderData.balanceSessionId,
                },
            };
        }
    }

    const sessionParams = {
        mode: "payment",
        line_items: [
            {
                price_data: {
                    currency: "eur",
                    product_data: {
                        name: "Solde - La boîte à histoires naaya (39,99 €)",
                        description: "Règlement du solde restant pour votre conteuse naaya réservée",
                    },
                    unit_amount: 3999, // 39,99 €
                },
                quantity: 1,
            },
            {
                price_data: {
                    currency: "eur",
                    product_data: {
                        name: `Frais de livraison (${shipping.label})`,
                        description: `Expédition vers ${destCountry} selon CGV art. 4`,
                    },
                    unit_amount: shipping.feeCents,
                },
                quantity: 1,
            },
        ],
        success_url: `${siteBaseUrl}/success?session_id={CHECKOUT_SESSION_ID}&balance=true`,
        cancel_url: `${siteBaseUrl}/`,
        locale: "fr",
        ...( (customerEmail || orderData.customerEmail || orderData.customer_email) && {
            customer_email: customerEmail || orderData.customerEmail || orderData.customer_email,
        }),
        metadata: {
            isBalancePayment: "true",
            originalOrderId: orderId,
            balanceProductPrice: "39.99",
            shippingFee: shipping.fee.toFixed(2),
            totalBalance: totalBalance.toFixed(2),
            destinationCountry: destCountry,
        },
    };

    const session = await stripe.checkout.sessions.create(sessionParams);

    return {
        statusCode: 200,
        body: {
            success: true,
            url: session.url,
            sessionId: session.id,
            productBalance: 39.99,
            shippingFee: shipping.fee,
            totalBalance,
            country: destCountry,
        },
    };
}

exports.handleCreateBalanceSessionLogic = handleCreateBalanceSessionLogic;

// =============================================
// Cloud Function — Création de session Stripe Solde Réservation
// =============================================
// Reçoit l'identifiant d'une commande deposit_paid et crée une session
// Stripe Checkout hébergée pour le solde produit (39,99 €) et les frais
// de port applicables selon le pays de destination (CGV Art. 4 et 5).
// =============================================
exports.createBalanceSession = onRequest(
    { region: "europe-west1", invoker: "public", secrets: [stripeSecretKey] },
    (req, res) => {
        strictCors(req, res, async () => {
            if (req.method !== "POST") {
                return res.status(405).json({ success: false, error: "Méthode non autorisée" });
            }

            try {
                const { orderId, country, customerEmail } = req.body;
                const db = admin.firestore();
                const stripe = getStripe();
                const siteBaseUrl = SITE_BASE_URL.value();

                const result = await handleCreateBalanceSessionLogic({
                    orderId,
                    country,
                    customerEmail,
                    db,
                    stripe,
                    siteBaseUrl,
                });

                return res.status(result.statusCode).json(result.body);
            } catch (err) {
                console.error("[createBalanceSession] Erreur:", err);
                return res.status(500).json({ success: false, error: err.message });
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

                // Récupère la session Stripe (avec les détails du client et les articles commandés)
                const session = await stripe.checkout.sessions.retrieve(sessionId, {
                    expand: ["customer_details", "line_items"],
                });

                const formattedItems = (session.line_items?.data || []).map(li => ({
                    id: li.id,
                    name: li.description || "Article naaya",
                    price: (li.price?.unit_amount || 0) / 100,
                    quantity: li.quantity || 1,
                }));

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
                        items: formattedItems,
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
/**
 * Logique métier principale du traitement des webhooks Stripe.
 * Séparée du contrôleur HTTP pour permettre un test unitaire et d'intégration
 * strict et reproductible (notamment échec asynchrone, idempotence et concurrence).
 */
async function handleStripeWebhookLogic({
    event,
    db,
    stripe,
    brevoApiKeyVal,
    adminAuth,
}) {
    if (!event || !event.id) {
        return { status: 400, body: { error: "Événement ou identifiant Stripe invalide." } };
    }

    const eventId = event.id;
    const eventRef = db.collection("stripe_events").doc(eventId);
    const eventDoc = await eventRef.get();

    // ── Vérification d'idempotence ──
    if (eventDoc.exists && eventDoc.data()?.status === "completed") {
        console.log(`Webhook: Événement ${eventId} déjà traité. Ignoré.`);
        return { status: 200, body: { received: true, alreadyProcessed: true } };
    }

    // ── ⚡ OPTIMISATION: Early Return ──
    const allowedEvents = [
        "checkout.session.completed",
        "checkout.session.async_payment_failed",
        "customer.subscription.created",
        "customer.subscription.updated",
        "customer.subscription.deleted"
    ];

    if (!allowedEvents.includes(event.type)) {
        return { status: 200, body: { received: true, ignored: true } };
    }

    // ── 1. Échec de paiement asynchrone (checkout.session.async_payment_failed) ──
    if (event.type === "checkout.session.async_payment_failed") {
        const session = event.data?.object || {};
        const isBalancePayment = session.metadata?.isBalancePayment === "true";
        const originalOrderId = session.metadata?.originalOrderId;

        if (isBalancePayment && originalOrderId) {
            console.log(`Webhook (Async Failed): Règlement du solde échoué pour la commande ${originalOrderId} (Session: ${session.id})`);
            const originalOrderRef = db.collection("orders").doc(originalOrderId);
            const anomalyRef = db.collection("payment_anomalies").doc(session.id);

            await db.runTransaction(async (transaction) => {
                const orderDoc = await transaction.get(originalOrderRef);
                if (orderDoc.exists) {
                    transaction.update(originalOrderRef, {
                        balanceStatus: "failed",
                        balance_status: "failed",
                        lastAsyncPaymentError: session.last_payment_error?.message || "Échec du paiement asynchrone",
                        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                    });
                }
                transaction.set(anomalyRef, {
                    type: "async_payment_failed",
                    orderId: originalOrderId,
                    sessionId: session.id,
                    paymentIntentId: session.payment_intent || null,
                    amountTotal: session.amount_total,
                    currency: session.currency,
                    status: "payment_failed",
                    detectedAt: admin.firestore.FieldValue.serverTimestamp(),
                    autoRefundExecuted: false,
                }, { merge: true });
            });
        } else {
            console.log(`Webhook (Async Failed): Commande échouée pour la session ${session.id}`);
            const orderRef = db.collection("orders").doc(session.id);
            await orderRef.set({
                status: "payment_failed",
                paymentStatus: "failed",
                payment_status: "failed",
                lastAsyncPaymentError: session.last_payment_error?.message || "Échec du paiement asynchrone",
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            }, { merge: true });
        }

        // Marquer l'événement Stripe comme complètement traité (idempotence)
        await eventRef.set({
            processedAt: admin.firestore.FieldValue.serverTimestamp(),
            type: event.type,
            status: "completed",
        }, { merge: true });

        return { status: 200, body: { received: true, handled: "async_payment_failed" } };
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
    if (firebaseUID && adminAuth?.getUser) {
        try {
            const userRecord = await adminAuth.getUser(firebaseUID);
            uid = userRecord.uid;
            console.log(`Webhook: Rattachement réussi via firebaseUID pour ${uid}`);
        } catch (err) {
            console.error(`Webhook: Impossible de récupérer l'utilisateur Auth pour firebaseUID ${firebaseUID}:`, err);
        }
    }

    // Étape 2 : Rattachement via stripeCustomerId (si on a déjà un customer id en base)
    if (!uid && stripeCustomerId) {
        // Recherche dans la collection parents
        const parentsSnapshot = await db.collection("parents")
            .where("stripeCustomerId", "==", stripeCustomerId)
            .limit(1)
            .get();

        if (!parentsSnapshot.empty) {
            uid = parentsSnapshot.docs[0].id;
            console.log(`Webhook: Rattachement réussi via stripeCustomerId dans /parents pour ${uid}`);
        } else {
            // Recherche alternative dans la collection subscriptions
            const subsSnapshot = await db.collection("subscriptions")
                .where("stripeCustomerId", "==", stripeCustomerId)
                .limit(1)
                .get();
            if (!subsSnapshot.empty) {
                uid = subsSnapshot.docs[0].data().parentId;
                console.log(`Webhook: Rattachement réussi via stripeCustomerId dans /subscriptions pour ${uid}`);
            }
        }
    }

    // Étape 3 : Rattachement de secours via l'email (dans la collection parents)
    if (!uid && customerEmail) {
        if (adminAuth?.getUserByEmail) {
            try {
                const userRecord = await adminAuth.getUserByEmail(customerEmail);
                uid = userRecord.uid;
                console.log(`Webhook: Rattachement réussi (secours) via Email pour ${uid}`);
            } catch (err) {
                // Ignore Auth error, continue to Firestore
            }
        }
        if (!uid) {
            const parentsEmailSnap = await db.collection("parents")
                .where("email", "==", customerEmail)
                .limit(1)
                .get();
            if (!parentsEmailSnap.empty) {
                uid = parentsEmailSnap.docs[0].id;
                console.log(`Webhook: Rattachement réussi (secours) via Email dans /parents pour ${uid}`);
            }
        }
    }

    // ── Logique de traitement par type d'événement ──
    if (event.type === "checkout.session.completed") {
        const session = event.data.object;

        // ── Cas particulier : Règlement du solde d'une réservation existante ──
        const isBalancePayment = session.metadata?.isBalancePayment === "true";
        const originalOrderId = session.metadata?.originalOrderId;

        if (isBalancePayment && originalOrderId) {
            console.log(`Webhook (Balance): Traitement du règlement du solde pour la commande ${originalOrderId} (Session: ${session.id})`);
            const originalOrderRef = db.collection("orders").doc(originalOrderId);
            const anomalyRef = db.collection("payment_anomalies").doc(session.id);

            let transactionResult = null;

            try {
                transactionResult = await db.runTransaction(async (transaction) => {
                    const orderDoc = await transaction.get(originalOrderRef);

                    // 1. Validation de l'existence de la commande d'origine
                    if (!orderDoc.exists) {
                        console.error(`Webhook (Balance): Commande d'origine introuvable: ${originalOrderId}`);
                        transaction.set(anomalyRef, {
                            type: "orphaned_balance_session",
                            orderId: originalOrderId,
                            sessionId: session.id,
                            paymentIntentId: session.payment_intent || null,
                            amountTotal: session.amount_total,
                            currency: session.currency,
                            status: "requires_investigation",
                            detectedAt: admin.firestore.FieldValue.serverTimestamp(),
                            autoRefundExecuted: false,
                        }, { merge: true });
                        return { status: "order_not_found" };
                    }

                    const orderData = orderDoc.data();

                    // 2. Protection atomique contre le double paiement (Concurrence / Race condition)
                    if (orderData.balanceStatus === "paid" || orderData.balance_status === "paid") {
                        console.warn(`Webhook (Balance): DOUBLE PAIEMENT DÉTECTÉ pour la commande ${originalOrderId}. La commande est DÉJÀ réglée.`);

                        // Consignation idempotente dans payment_anomalies (sans remboursement automatique)
                        transaction.set(anomalyRef, {
                            type: "duplicate_balance_payment",
                            orderId: originalOrderId,
                            sessionId: session.id,
                            paymentIntentId: session.payment_intent || null,
                            amountTotal: session.amount_total,
                            currency: session.currency,
                            customerEmail: session.customer_details?.email || session.customer_email || orderData.customerEmail || null,
                            detectedAt: admin.firestore.FieldValue.serverTimestamp(),
                            status: "requires_manual_action",
                            actionRequired: "Examen manuel par l'administrateur pour remboursement (sans remboursement automatique)",
                            autoRefundExecuted: false,
                        }, { merge: true });

                        // Enregistrement d'un drapeau d'alerte sur la commande pour l'admin
                        transaction.update(originalOrderRef, {
                            hasPaymentAnomaly: true,
                            lastAnomalyType: "duplicate_balance_payment",
                            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                        });

                        return { status: "duplicate_payment_detected", anomalyRecorded: true };
                    }

                    // 3. Validation de la devise
                    const sessionCurrency = (session.currency || "").toLowerCase();
                    if (sessionCurrency !== "eur") {
                        console.error(`Webhook (Balance): Devise invalide (${sessionCurrency}) pour la commande ${originalOrderId}`);
                        transaction.set(anomalyRef, {
                            type: "invalid_currency",
                            orderId: originalOrderId,
                            sessionId: session.id,
                            expectedCurrency: "eur",
                            receivedCurrency: sessionCurrency,
                            amountTotal: session.amount_total,
                            status: "requires_investigation",
                            detectedAt: admin.firestore.FieldValue.serverTimestamp(),
                            autoRefundExecuted: false,
                        }, { merge: true });

                        return { status: "invalid_currency" };
                    }

                    // 4. Validation du montant (tolérance de 1 centime d'arrondi)
                    const expectedTotalBalance = orderData.totalBalanceDue || orderData.total_balance_due || (39.99 + (orderData.shippingFeeDue || 4.90));
                    const expectedCents = Math.round(expectedTotalBalance * 100);
                    const receivedCents = session.amount_total || 0;

                    if (Math.abs(receivedCents - expectedCents) > 1) {
                        console.error(`Webhook (Balance): Montant non concordant pour ${originalOrderId}: attendu ${expectedCents} cts, reçu ${receivedCents} cts`);
                        transaction.set(anomalyRef, {
                            type: "amount_mismatch",
                            orderId: originalOrderId,
                            sessionId: session.id,
                            paymentIntentId: session.payment_intent || null,
                            expectedAmountCents: expectedCents,
                            receivedAmountCents: receivedCents,
                            status: "requires_investigation",
                            detectedAt: admin.firestore.FieldValue.serverTimestamp(),
                            autoRefundExecuted: false,
                        }, { merge: true });

                        return { status: "amount_mismatch" };
                    }

                    // 5. Tout est valide -> Marquer la commande comme intégralement payée
                    transaction.update(originalOrderRef, {
                        status: "paid",
                        balanceStatus: "paid",
                        balance_status: "paid",
                        balancePaidAt: admin.firestore.FieldValue.serverTimestamp(),
                        balanceAmountPaid: session.amount_total, // centimes
                        balancePaymentIntentId: session.payment_intent || null,
                        balanceSessionId: session.id,
                        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
                    });

                    return { status: "success" };
                });
            } catch (txErr) {
                console.error(`Webhook (Balance): Erreur de transaction Firestore pour ${originalOrderId}:`, txErr);
                return { status: 500, body: { error: "Transaction Firestore échouée." } };
            }

            // 6. Marquer l'événement Stripe comme complété pour idempotence
            await eventRef.set({
                processedAt: admin.firestore.FieldValue.serverTimestamp(),
                type: event.type,
                status: "completed",
                isBalancePayment: true,
                originalOrderId,
                result: transactionResult.status,
            }, { merge: true });

            console.log(`Webhook (Balance): Résultat pour commande ${originalOrderId} : ${transactionResult.status} (AUCUNE seconde commande créée).`);
            return {
                status: 200,
                body: {
                    received: true,
                    balanceUpdated: transactionResult.status === "success",
                    orderId: originalOrderId,
                    result: transactionResult.status,
                }
            };
        }

        console.log(`Webhook (Session): Création de la commande pour la session ${session.id}`);

        // A. Si le client est connecté, on associe le Stripe Customer ID à son compte parent
        if (uid) {
            try {
                await db.collection("parents").doc(uid).set({
                    stripeCustomerId: stripeCustomerId || null,
                }, { merge: true });
                console.log(`Webhook (Session): Parent ${uid} mis à jour avec stripeCustomerId.`);
            } catch (err) {
                console.error(`[Firestore Webhook Error] Échec de la mise à jour du parent ${uid}:`, err);
            }
        }

        // B. Récupération des articles commandés auprès de Stripe
        let lineItems = [];
        try {
            const stripeClient = stripe || getStripe();
            const lineItemsSnapshot = await stripeClient.checkout.sessions.listLineItems(session.id);
            lineItems = lineItemsSnapshot.data || [];
        } catch (err) {
            console.error(`[Stripe Webhook Error] Impossible de récupérer les articles pour la session ${session.id}:`, err);
        }

        // C. Enregistrement de la commande structurée v4
        const isReservation = session.metadata?.isReservation === "true" ||
            lineItems.some(item => {
                const desc = (item.description || "").toLowerCase();
                const prodId = item.price?.product || "";
                return prodId === "acompte-boite-naaya" || desc.includes("acompte") || desc.includes("réservation");
            });

        const depositAmount = isReservation
            ? (parseFloat(session.metadata?.depositAmount) || 30.00)
            : null;
        const balanceDue = isReservation
            ? (parseFloat(session.metadata?.balanceDue) || 39.99)
            : null;
        const shippingFeeDue = isReservation
            ? (parseFloat(session.metadata?.shippingFeeDue) || 4.90)
            : null;
        const totalBalanceDue = isReservation
            ? (parseFloat(session.metadata?.totalBalanceDue) || 44.89)
            : null;

        const orderStatus = isReservation
            ? (session.payment_status === "paid" ? "deposit_paid" : "pending")
            : (session.payment_status === "paid" ? "paid" : "pending");

        const orderData = {
            parentId: uid || "guest",
            customerEmail: customerEmail || session.customer_details?.email || "",
            customer_email: customerEmail || session.customer_details?.email || "",
            amountTotal: session.amount_total, // centimes
            amount_total: session.amount_total,
            total_amount: Math.round(((session.amount_total || 0) / 100) * 100) / 100, // euros
            status: orderStatus,
            isReservation: !!isReservation,
            ...(isReservation && {
                reservationType: "deposit",
                depositAmount: depositAmount,
                deposit_amount: depositAmount,
                depositAmountCents: Math.round(depositAmount * 100),
                balanceDue: balanceDue,
                balance_due: balanceDue,
                balanceDueCents: Math.round(balanceDue * 100),
                shippingFeeDue: shippingFeeDue,
                shipping_fee_due: shippingFeeDue,
                shippingFeeDueCents: Math.round(shippingFeeDue * 100),
                totalBalanceDue: totalBalanceDue,
                total_balance_due: totalBalanceDue,
                totalBalanceDueCents: Math.round(totalBalanceDue * 100),
                balanceStatus: "pending",
                balance_status: "pending",
            }),
            shippingAddress: {
                street: session.shipping_details?.address?.line1 || "",
                city: session.shipping_details?.address?.city || "",
                postalCode: session.shipping_details?.address?.postal_code || "",
                country: session.shipping_details?.address?.country || ""
            },
            billingAddress: {
                street: session.customer_details?.address?.line1 || "",
                city: session.customer_details?.address?.city || "",
                postalCode: session.customer_details?.address?.postal_code || "",
                country: session.customer_details?.address?.country || ""
            },
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            created_at: admin.firestore.FieldValue.serverTimestamp()
        };

        try {
            const orderRef = db.collection("orders").doc(session.id);
            const batch = db.batch();

            batch.set(orderRef, orderData, { merge: true });

            // Écriture de chaque article de la commande dans la sous-collection orderItems
            lineItems.forEach((item, idx) => {
                let productType = "other";
                const desc = item.description?.toLowerCase() || "";
                if (desc.includes("boîte") || desc.includes("conteuse") || desc.includes("acompte")) {
                    productType = "box";
                } else if (desc.includes("carte") || desc.includes("conte")) {
                    productType = "card";
                } else if (desc.includes("housse")) {
                    productType = "accessory";
                }

                // ID déterministe pour éviter les doublons en cas de rejeu
                const itemRef = orderRef.collection("orderItems").doc(`item_${idx}`);
                batch.set(itemRef, {
                    productId: item.price?.product || "unknown",
                    type: productType,
                    title: item.description || "Article",
                    price: item.price?.unit_amount || 0, // centimes
                    quantity: item.quantity || 1
                }, { merge: true });
            });

            await batch.commit();
            console.log(`Webhook (Session): Commande ${session.id} enregistrée avec succès (${orderStatus}).`);

            // Décrémentation atomique des stocks pour les produits physiques commandés
            if (session.payment_status === "paid") {
                try {
                    const pendingDoc = await db.collection("pending_checkouts").doc(session.id).get();
                    if (pendingDoc.exists) {
                        const pendingItems = pendingDoc.data().items || [];
                        for (const pItem of pendingItems) {
                            if (pItem.id && pItem.quantity) {
                                const lookupId = pItem.id.startsWith("boite-naaya") ? "boite-histoire-naaya" : pItem.id;
                                const prodRef = db.collection("products").doc(lookupId);
                                const prodSnap = await prodRef.get();
                                if (prodSnap.exists && typeof prodSnap.data().stock === "number") {
                                    await prodRef.update({
                                        stock: admin.firestore.FieldValue.increment(-Math.abs(pItem.quantity)),
                                        updatedAt: admin.firestore.FieldValue.serverTimestamp()
                                    });
                                    console.log(`[Stock] Décrémenté de ${pItem.quantity} pour le produit ${lookupId}`);
                                }
                            }
                        }
                    }
                } catch (stockErr) {
                    console.warn(`[Webhook] Décrémentation de stock omise pour ${session.id}:`, stockErr.message);
                }
            }
        } catch (err) {
            console.error(`[Firestore Webhook Error] Échec de l'écriture de la commande ${session.id}:`, err.message);
            throw err;
        }

        const effectiveBrevoApiKey = brevoApiKeyVal || (typeof brevoApiKey?.value === 'function' ? brevoApiKey.value() : null);

        // Sync avec Brevo (Mise à jour du contact)
        if (customerEmail && effectiveBrevoApiKey) {
            try {
                let firstName = "";
                let lastName = "";
                if (session.customer_details && session.customer_details.name) {
                    const nameParts = session.customer_details.name.split(" ");
                    firstName = nameParts[0];
                    if (nameParts.length > 1) {
                        lastName = nameParts.slice(1).join(" ");
                    }
                }

                const brevoAttributes = {
                    PLAN_STATUS: "premium",
                    TAGS: "client_premium"
                };
                if (firstName) brevoAttributes.PRENOM = firstName;
                if (lastName) brevoAttributes.NOM = lastName;

                if (session.metadata && session.metadata.newsletter === "true") {
                    brevoAttributes.NEWSLETTER_OPT_IN = true;
                }
                const response = await fetch("https://api.brevo.com/v3/contacts", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "api-key": effectiveBrevoApiKey,
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({
                        email: customerEmail,
                        attributes: brevoAttributes,
                        updateEnabled: true
                    })
                });
                if (response.ok) {
                    console.log(`Webhook (Brevo): Contact mis à jour pour la session ${session.id}.`);
                }
            } catch (err) {
                console.error("[Webhook] Erreur lors de la sync Brevo contact:", err.message);
            }
        }

        // D. Expédition sécurisée de l'e-mail de confirmation (Server-side)
        if (session.payment_status === "paid" && customerEmail && effectiveBrevoApiKey) {
            let orderItemsForEmail = [];
            let customStoryForEmail = null;

            try {
                const pendingDoc = await db.collection("pending_checkouts").doc(session.id).get();
                if (pendingDoc.exists) {
                    const pendingData = pendingDoc.data();
                    orderItemsForEmail = pendingData.items || [];
                    customStoryForEmail = pendingData.customStory || null;
                }
            } catch (pendingErr) {
                console.warn(`[Webhook] Lecture pending_checkouts omise pour ${session.id}`);
            }

            // Fallback sur lineItems Stripe si pending_checkouts n'était pas disponible
            if (orderItemsForEmail.length === 0 && lineItems.length > 0) {
                orderItemsForEmail = lineItems.map((li) => ({
                    name: li.description || "Article naaya",
                    price: (li.price?.unit_amount || 0) / 100,
                    quantity: li.quantity || 1,
                }));
            }

            // Fallback customStory depuis metadata
            if (!customStoryForEmail && session.metadata?.hasCustomStory === "true") {
                customStoryForEmail = {
                    childName: session.metadata.childName || "",
                    storyTitle: session.metadata.storyTitle || "",
                    culture: session.metadata.culture || "",
                    theme: session.metadata.theme || "",
                };
            }

            try {
                await processOrderConfirmationEmail({
                    brevoApiKey: effectiveBrevoApiKey,
                    sessionId: session.id,
                    customerEmail,
                    customerName: session.customer_details?.name || "",
                    amountTotal: session.amount_total,
                    items: orderItemsForEmail,
                    customStory: customStoryForEmail,
                    db
                });
            } catch (emailErr) {
                console.error(`[Webhook] Échec envoi confirmation Brevo pour ${session.id}:`, emailErr.message);
                throw emailErr;
            }
        }
    } else if (event.type.startsWith("customer.subscription")) {
        // Traitement d'un abonnement
        const subscription = event.data.object;

        if (uid) {
            const priceItem = subscription.items?.data?.[0]?.price;
            const subscriptionData = {
                parentId: uid,
                status: subscription.status,
                planId: priceItem?.id || null,
                currentPeriodStart: admin.firestore.Timestamp.fromDate(new Date(subscription.current_period_start * 1000)),
                currentPeriodEnd: admin.firestore.Timestamp.fromDate(new Date(subscription.current_period_end * 1000)),
                createdAt: admin.firestore.Timestamp.fromDate(new Date(subscription.created * 1000)),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            };

            try {
                await db.collection("subscriptions").doc(subscription.id).set(subscriptionData, { merge: true });
                await db.collection("parents").doc(uid).set({
                    stripeCustomerId: subscription.customer,
                }, { merge: true });
                console.log(`Webhook (Abonnement): Abonnement ${subscription.id} mis à jour pour le parent ${uid} (${subscription.status}).`);
            } catch (err) {
                console.error(`[Firestore Webhook Error] Échec de la mise à jour de l'abonnement ${subscription.id}:`, err);
                throw err;
            }
        } else {
            console.warn(`Webhook (Abonnement): Aucun utilisateur trouvé pour le client Stripe ${stripeCustomerId}.`);
        }
    }

    // Marquer l'événement Stripe comme complètement traité (idempotence)
    await eventRef.set({
        processedAt: admin.firestore.FieldValue.serverTimestamp(),
        type: event.type,
        status: "completed",
    }, { merge: true });

    return { status: 200, body: { received: true } };
}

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

        try {
            const db = admin.firestore();
            const stripe = getStripe();
            const result = await handleStripeWebhookLogic({
                event,
                db,
                stripe,
                brevoApiKeyVal: brevoApiKey.value(),
                adminAuth: admin.auth(),
            });
            return res.status(result.status || 200).json(result.body || { received: true });
        } catch (webhookErr) {
            console.error(`[Webhook Stripe] Échec critique du traitement de l'événement ${event?.id}:`, webhookErr.message);
            // Réponse 500 explicite pour que Stripe déclenche son mécanisme de rejeu automatique
            return res.status(500).json({
                error: "Erreur serveur lors du traitement du webhook Stripe",
                message: webhookErr.message,
            });
        }
    }
);

exports.handleStripeWebhookLogic = handleStripeWebhookLogic;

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

            // Échappement des caractères HTML pour éviter les injections
            const escapeHtml = (str) => String(str || "")
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');

            const safeName = escapeHtml(name);
            const safeEmail = escapeHtml(email);
            const safeSubject = escapeHtml(subject);
            const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');

            // Envoi direct via l'API transactionnelle Brevo (évite la dépendance getBrevoClient non définie)
            const brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
                method: "POST",
                headers: {
                    "accept": "application/json",
                    "content-type": "application/json",
                    "api-key": brevoApiKey.value()
                },
                body: JSON.stringify({
                    subject: `[naaya] Nouveau message de ${safeName}`,
                    htmlContent: `
                        <div style="font-family: sans-serif; color: #333;">
                            <h2>Nouveau message depuis le formulaire de contact naaya</h2>
                            <p>Vous avez reçu un message de : <strong>${safeName}</strong> (${safeEmail})</p>
                            <p><strong>Sujet :</strong> ${safeSubject}</p>
                            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                            <p><strong>Message :</strong></p>
                            <p style="white-space: pre-wrap;">${safeMessage}</p>
                        </div>
                    `,
                    sender: { name: "Formulaire naaya", email: "contact@my-naaya.com" },
                    to: [{ email: "contact@my-naaya.com", name: "Équipe naaya" }],
                    replyTo: { email: email, name: name }
                })
            });

            if (!brevoResponse.ok) {
                const errText = await brevoResponse.text();
                console.error(`[Contact] ❌ Erreur API Brevo (${brevoResponse.status}):`, errText);
                return res.status(500).json({ success: false, error: "L'envoi de l'email a échoué." });
            }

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
    { region: "europe-west1", invoker: "public", secrets: [recaptchaSecretKey, brevoApiKey] },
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

                // 3. Synchronisation avec Brevo (Liste #7) via API REST directe
                // On utilise fetch directement plutôt que le SDK pour éviter
                // les problèmes d'initialisation du singleton en Cloud Functions Gen 2.
                try {
                    const brevoListId = parseInt(brevoListNewsletterId.value());
                    const brevoPayload = {
                        email: email,
                        attributes: {
                            PRENOM: firstName || "",
                            NEWSLETTER_OPT_IN: true,
                        },
                        listIds: [brevoListId],
                        updateEnabled: true, // Crée le contact OU met à jour ses infos s'il existe déjà
                    };

                    console.log(`[Newsletter] Inscription Brevo pour ${email} dans la liste #${brevoListId}...`);

                    const brevoResponse = await fetch("https://api.brevo.com/v3/contacts", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Accept": "application/json",
                            "api-key": brevoApiKey.value(),
                        },
                        body: JSON.stringify(brevoPayload),
                    });

                    // HTTP 204 = contact déjà existant et mis à jour (pas d'erreur)
                    if (brevoResponse.ok || brevoResponse.status === 204) {
                        console.log(`[Newsletter] ✅ Inscription Brevo réussie pour ${email}.`);
                    } else {
                        const brevoError = await brevoResponse.text();
                        console.error(`[Newsletter] ❌ Erreur API Brevo (${brevoResponse.status}): ${brevoError}`);
                    }
                } catch (brevoError) {
                    // On consigne l'erreur sans bloquer le retour client (l'inscription Firestore a réussi)
                    console.error(`[Newsletter] ❌ Erreur réseau Brevo pour ${email}:`, brevoError.message);
                }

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
 * Cloud Function déclenchée lors de la création ou modification d'un profil parent.
 * Synchronise automatiquement le contact avec Brevo via le SDK officiel.
 */
exports.syncUserWithBrevo = onDocumentWritten(
    {
        document: "parents/{parentId}",
        secrets: [brevoApiKey],
        region: "europe-west1"
    },
    async (event) => {
        const parentId = event.params.parentId;
        console.log(`[BrevoSync] Début de synchronisation pour le parent: ${parentId}`);

        const beforeData = event.data.before.exists ? event.data.before.data() : null;
        const afterData = event.data.after.exists ? event.data.after.data() : null;

        // Si le document est supprimé, on ne fait rien
        if (!afterData) {
            console.log(`[BrevoSync] Document supprimé pour ${parentId}. Fin.`);
            return null;
        }

        // On vérifie si les champs pertinents pour Brevo ont changé
        const relevantFieldsChanged = !beforeData ||
            beforeData.email !== afterData.email ||
            beforeData.firstName !== afterData.firstName ||
            beforeData.lastName !== afterData.lastName ||
            beforeData.newsletter !== afterData.newsletter ||
            beforeData.stripeCustomerId !== afterData.stripeCustomerId;

        if (!relevantFieldsChanged) {
            console.log(`[BrevoSync] Aucun changement pertinent détecté pour ${parentId}.`);
            return null;
        }

        const email = afterData.email;
        if (!email) {
            console.warn(`[BrevoSync] Email manquant pour le parent ${parentId}.`);
            return null;
        }

        try {
            const db = admin.firestore();
            // Charger l'état d'abonnement actif depuis la collection racine subscriptions
            const subsSnapshot = await db.collection("subscriptions")
                .where("parentId", "==", parentId)
                .where("status", "in", ["active", "trialing"])
                .limit(1)
                .get();

            const isSubscribed = !subsSnapshot.empty;
            const apiInstance = getBrevoContactsApi();

            // Préparation des attributs Brevo
            const attributes = {};
            if (afterData.firstName) attributes.PRENOM = afterData.firstName;
            if (afterData.lastName) attributes.NOM = afterData.lastName;
            if (afterData.newsletter !== undefined) attributes.OPT_IN = afterData.newsletter;

            // SUBSCRIBED: vrai si l'utilisateur a au moins un abonnement actif en base
            attributes.SUBSCRIBED = isSubscribed;

            console.log(`[BrevoSync] Tentative de synchro pour ${email}...`);
            console.log(`[BrevoSync] Attributs envoyés:`, JSON.stringify(attributes));
            console.log(`[BrevoSync] Liste ID cible: ${brevoListId.value()}`);

            // Appel API direct via fetch
            const brevoPayload = {
                email: email,
                attributes: attributes,
                listIds: [parseInt(brevoListId.value())],
                updateEnabled: true // Gère création ET mise à jour
            };

            const response = await fetch("https://api.brevo.com/v3/contacts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "api-key": brevoApiKey.value(),
                },
                body: JSON.stringify(brevoPayload),
            });

            if (response.ok || response.status === 204) {
                console.log(`[BrevoSync] ✅ SUCCÈS: Parent ${email} synchronisé avec Brevo.`);
            } else {
                const brevoError = await response.text();
                console.error(`[BrevoSync] ❌ Erreur API Brevo (${response.status}): ${brevoError}`);
            }

        } catch (error) {
            // Log d'erreur détaillé
            let errorDetail = error.message;
            if (error.response && error.response.body) {
                errorDetail = JSON.stringify(error.response.body);
            }
            console.error(`[BrevoSync] ❌ ERREUR API Brevo pour ${email}:`, errorDetail);
        }

        return null;
    }
);
