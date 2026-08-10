#!/usr/bin/env node

// =============================================
// Script de Seed — Premier Produit naaya
// =============================================
// Utilise l'API REST Firestore avec le refresh token
// de Firebase CLI (pas besoin de gcloud ni service account).
// Usage : node functions/seed-products.js
// =============================================

const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

// ── 1. Récupérer le refresh token Firebase CLI ──

const configPath = path.join(
    require("os").homedir(),
    ".config", "configstore", "firebase-tools.json"
);

let refreshToken;
try {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    refreshToken = config.tokens?.refresh_token;
    if (!refreshToken) throw new Error("Refresh token introuvable");
} catch (err) {
    console.error("❌ Token Firebase CLI introuvable :", err.message);
    process.exit(1);
}

// ── 2. Échanger le refresh token contre un access token ──


if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.error("❌ Variables d'environnement GOOGLE_CLIENT_ID ou GOOGLE_CLIENT_SECRET manquantes.");
    console.error("💡 Veuillez les définir dans le fichier .env à la racine ou en ligne de commande.");
    process.exit(1);
}

async function getAccessToken() {
    const resp = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: refreshToken,
            client_id: process.env.GOOGLE_CLIENT_ID,
            client_secret: process.env.GOOGLE_CLIENT_SECRET,
        }),
    });
    const data = await resp.json();
    if (!data.access_token) {
        throw new Error("Impossible d'obtenir un access token : " + JSON.stringify(data));
    }
    return data.access_token;
}

// ── 3. Insérer le document via l'API REST Firestore ──

async function seed() {
    console.log("🌱 Insertion du produit « La Boîte à Histoires naaya »...\n");

    const accessToken = await getAccessToken();
    console.log("🔑 Access token obtenu avec succès.");

    const projectId = "naaya-landing-page-v37b8";
    const docId = "boite-histoire-naaya";
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products?documentId=${docId}`;

    // Firestore REST API utilise un format spécifique pour les valeurs
    const body = {
        fields: {
            slug: { stringValue: "boite-histoire-naaya" },
            name: { stringValue: "La Boîte à Histoires naaya" },
            price: { doubleValue: 69.99 },
            stock_quantity: { integerValue: "1000" },
            description: {
                stringValue:
                    "Conteur d'histoires interactif, sans écran et sans ondes pour les enfants de 3 à 10 ans. Fabriqué en France.",
            },
            category: { stringValue: "Éducatif / Sans écran" },
            main_image: { stringValue: "https://my-naaya.com/assets/header-child.webp" },
            gallery: { arrayValue: { values: [] } },
            pedagogical_features: {
                mapValue: {
                    fields: {
                        mental_imagery: { booleanValue: true },
                        cognitive_focus: { booleanValue: true },
                        language_acquisition: { booleanValue: true },
                        emotional_intelligence: { booleanValue: true },
                        digital_detox: { booleanValue: true },
                    },
                },
            },
            characteristics: {
                mapValue: {
                    fields: {
                        autonomie: { stringValue: "8h" },
                        capacite: { stringValue: "10 histoires" },
                        age: { stringValue: "3-10 ans" },
                    },
                },
            },
            created_at: { timestampValue: new Date().toISOString() },
            updated_at: { timestampValue: new Date().toISOString() },
        },
    };

    const resp = await fetch(url, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    if (resp.ok) {
        const result = await resp.json();
        console.log("\n✅ Produit inséré avec succès !");
        console.log(`   → Document    : ${result.name}`);
        console.log("   → Nom         : La Boîte à Histoires naaya");
        console.log("   → Prix        : 69.99€");
        console.log("   → Stock       : 1000");
        console.log("   → Catégorie   : Éducatif / Sans écran");
        console.log("   → Autonomie   : 8h");
        console.log("   → Capacité    : 10 histoires");
        console.log("   → Âge cible   : 3-10 ans");
    } else {
        const error = await resp.json();
        console.error("❌ Erreur Firestore :", JSON.stringify(error, null, 2));
        process.exit(1);
    }
}

seed();
