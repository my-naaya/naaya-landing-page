#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const projectId = "naaya-landing-page-v37b8";

const configPath = path.join(
    require("os").homedir(),
    ".config", "configstore", "firebase-tools.json"
);

let refreshToken;
try {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    refreshToken = config.tokens?.refresh_token;
} catch (err) {
    console.error("❌ Token Firebase CLI introuvable");
    process.exit(1);
}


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
    return data.access_token;
}

async function debug() {
    const accessToken = await getAccessToken();
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users?pageSize=5`;

    const resp = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });

    if (resp.ok) {
        const data = await resp.json();
        console.log("Documents dans /users :");
        if (data.documents) {
            data.documents.forEach(doc => {
                console.log(`- ID: ${doc.name.split('/').pop()}`);
                console.log(`  Email: ${doc.fields.email ? doc.fields.email.stringValue : 'N/A'}`);
            });
        } else {
            console.log("Aucun document trouvé dans /users.");
        }
    } else {
        const err = await resp.json();
        console.error("Erreur:", JSON.stringify(err, null, 2));
    }
}

debug();
