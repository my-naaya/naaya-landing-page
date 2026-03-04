/**
 * Script de mise à jour manuelle de isPremium dans Firestore
 * Utilise la Firebase CLI pour obtenir un token d'accès
 * Usage: node scripts/set-premium.js <email>
 */

const { execSync } = require("child_process");
const https = require("https");

const PROJECT_ID = "naaya-landing-page-v37b8";
const EMAIL = process.argv[2] || "contact@my-naaya.com";

// 1. Obtenir un token d'accès via Firebase CLI
function getToken() {
    try {
        const result = execSync(
            "npx firebase-tools@latest --project " + PROJECT_ID + " login:list 2>/dev/null | head -1",
            { encoding: "utf8" }
        );
        // Essai alternatif — utiliser le token GCP
        const token = execSync(
            "npx firebase-tools@latest --project " + PROJECT_ID + " projects:list --format=json 2>/dev/null | head -1",
            { encoding: "utf8" }
        );
        return null;
    } catch (e) {
        return null;
    }
}

// 2. Rechercher un utilisateur Firebase Auth via REST
async function findUserByEmail(email) {
    return new Promise((resolve, reject) => {
        // Utiliser google-auth-library style via firebase-admin ADC pattern
        const { execSync } = require("child_process");
        try {
            // Tente de récupérer le token via gcloud si disponible
            const token = execSync("gcloud auth print-access-token 2>/dev/null", { encoding: "utf8" }).trim();
            resolve(token);
        } catch (e) {
            // Fallback: utilise le token Firebase CLI
            try {
                // Lit le fichier de config Firebase CLI
                const os = require("os");
                const path = require("path");
                const fs = require("fs");
                const configPath = path.join(os.homedir(), ".config", "configstore", "firebase-tools.json");
                if (fs.existsSync(configPath)) {
                    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
                    const tokens = config.tokens;
                    if (tokens && tokens.access_token) {
                        resolve(tokens.access_token);
                    } else {
                        resolve(null);
                    }
                } else {
                    resolve(null);
                }
            } catch (err) {
                resolve(null);
            }
        }
    });
}

async function makeRequest(options, body) {
    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            let data = "";
            res.on("data", (chunk) => data += chunk);
            res.on("end", () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
                catch (e) { resolve({ status: res.statusCode, body: data }); }
            });
        });
        req.on("error", reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function main() {
    console.log(`\n🔍 Recherche de l'utilisateur : ${EMAIL}`);
    console.log(`📋 Projet : ${PROJECT_ID}\n`);

    const token = await findUserByEmail(EMAIL);

    if (!token) {
        console.log("❌ Impossible d'obtenir un token d'accès.");
        console.log("\n💡 Pour mettre à jour manuellement, utilise la Firebase Console :");
        console.log(`   https://console.firebase.google.com/project/${PROJECT_ID}/firestore`);
        console.log("\n   Étapes :");
        console.log("   1. Ouvre Firestore → collection 'users'");
        console.log("   2. Si l'utilisateur n'existe pas, crée un document avec son UID Firebase Auth");
        console.log("   3. Ajoute le champ 'isPremium' = true");
        return;
    }

    console.log("✅ Token obtenu.");

    // Recherche de l'utilisateur par email via l'API Identity
    console.log(`🔍 Recherche UID pour ${EMAIL}...`);
    const lookupRes = await makeRequest({
        hostname: "identitytoolkit.googleapis.com",
        path: `/v1/projects/${PROJECT_ID}/accounts:lookup`,
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
        },
    }, { email: [EMAIL] });

    console.log("Résultat lookup:", JSON.stringify(lookupRes.body, null, 2).slice(0, 500));

    const users = lookupRes.body.users;
    if (!users || users.length === 0) {
        console.log(`\n⚠️  Aucun utilisateur Firebase Auth trouvé avec l'email ${EMAIL}`);
        console.log("   → L'achat a été fait en tant qu'invité (sans compte).");
        console.log("   → Vérifie la collection /guest_orders dans Firestore.");
        return;
    }

    const uid = users[0].localId;
    console.log(`✅ UID trouvé : ${uid}`);

    // Mise à jour Firestore
    console.log("\n📝 Mise à jour de isPremium dans Firestore...");
    const firestoreUrl = `/v1/projects/${PROJECT_ID}/databases/(default)/documents/users/${uid}?updateMask.fieldPaths=isPremium&updateMask.fieldPaths=premiumSince`;

    const updateRes = await makeRequest({
        hostname: "firestore.googleapis.com",
        path: firestoreUrl,
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
        },
    }, {
        fields: {
            isPremium: { booleanValue: true },
            premiumSince: { timestampValue: new Date().toISOString() },
        }
    });

    if (updateRes.status === 200) {
        console.log(`\n✅ SUCCESS : isPremium mis à jour à true pour ${EMAIL} (UID: ${uid})`);
    } else {
        console.log(`\n❌ Erreur Firestore (${updateRes.status}):`, JSON.stringify(updateRes.body, null, 2).slice(0, 300));
    }
}

main().catch(console.error);
