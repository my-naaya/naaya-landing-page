#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const userEmail = "naayabox@gmail.com";
const projectId = "naaya-landing-page-v37b8";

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

// ── 3. Surveiller le statut isPremium via Long Polling ──
async function monitor() {
    console.log(`🚀 Démarrage de la surveillance pour ${userEmail}...`);

    let accessToken;
    try {
        accessToken = await getAccessToken();
    } catch (err) {
        console.error("❌ Erreur d'authentification :", err.message);
        process.exit(1);
    }

    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;

    const queryBody = {
        structuredQuery: {
            from: [{ collectionId: "users" }],
            where: {
                fieldFilter: {
                    field: { fieldPath: "email" },
                    op: "EQUAL",
                    value: { stringValue: userEmail }
                }
            },
            limit: 1
        }
    };

    const poll = async () => {
        try {
            const resp = await fetch(url, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(queryBody),
            });

            if (!resp.ok) {
                const errData = await resp.json();
                console.error("❌ Erreur API Firestore :", JSON.stringify(errData, null, 2));
                // Si le token est expiré (401), on le rafraîchit
                if (resp.status === 401) {
                    console.log("🔄 Rafraîchissement du token...");
                    accessToken = await getAccessToken();
                }
                setTimeout(poll, 5000);
                return;
            }

            const results = await resp.json();
            // runQuery renvoie un tableau d'objets { document: ... }
            if (!results || results.length === 0 || !results[0].document) {
                console.log(`[${new Date().toLocaleTimeString()}] Utilisateur non trouvé. En attente...`);
                setTimeout(poll, 10000);
                return;
            }

            const doc = results[0].document;
            const fields = doc.fields || {};
            const isPremium = fields.isPremium ? fields.isPremium.booleanValue : false;

            console.log(`[${new Date().toLocaleTimeString()}] Status: ${isPremium ? "PREMIUM ✅" : "Standard ⏳"}`);

            if (isPremium === true) {
                console.log("\n✨ SUCCESS_PREMIUM_DETECTED ✨");
                process.exit(0);
            }

            setTimeout(poll, 5000); // On vérifie toutes les 5 secondes
        } catch (err) {
            console.error("❌ Erreur réseau/script :", err.message);
            setTimeout(poll, 10000);
        }
    };

    poll();
}

monitor();
