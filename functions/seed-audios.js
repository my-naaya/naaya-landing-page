#!/usr/bin/env node

// =============================================
// Script de Seed — Histoire audio de test
// =============================================
// Crée un document de test dans la collection "audios"
// pour visualiser la page /audios/?id=mystere-foret-enchantee
//
// Utilise l'API REST Firestore avec le refresh token
// de Firebase CLI (pas besoin de gcloud ni service account).
//
// Usage : node functions/seed-audios.js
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
    console.log("🌱 Insertion de l'histoire audio de test...\n");

    const accessToken = await getAccessToken();
    console.log("🔑 Access token obtenu avec succès.");

    const projectId = "naaya-landing-page-v37b8";
    const docId = "mystere-foret-enchantee";
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/audios?documentId=${docId}`;

    // Données de l'histoire audio au format Firestore REST API
    const body = {
        fields: {
            slug: { stringValue: "mystere-foret-enchantee" },
            title: { stringValue: "Le mystère de la forêt enchantée" },
            price: { doubleValue: 4.90 },
            description: {
                stringValue:
                    "Plongez au cœur d'une aventure inoubliable où magie et mystère s'entrelacent. La jeune héroïne Éla part à la découverte d'un monde caché, peuplé de créatures fantastiques et de secrets ancestraux.\nAlors que les ombres menacent de s'étendre sur le royaume, Éla devra faire preuve de courage et d'ingéniosité. Guidée par une ancienne prophétie, elle rencontrera des alliés improbables et affrontera des épreuves qui testeront la force de son esprit.\nUne épopée sonore riche en émotions, conçue pour éveiller l'imaginaire des petits comme des grands.",
            },
            duration: { stringValue: "15 minutes" },
            age: { stringValue: "3 à 6 ans" },
            cover_image: {
                stringValue:
                    "https://lh3.googleusercontent.com/aida-public/AB6AXuD--nxdroyjpbejegdvg87UlJga9b6bxwBpuWXsJJeRbeofixgS_apV3oDSdlaMyB0f8jT33YsRaXVgdPMoVjiXpKzif2albrZAUrrdbkxx3v77VZG4tYZTST9OY9blYVSfHF2gF0bH8TFgtp1YuVufRRm7_DJuG5wa7ZMAHyk8iVeZvSa1wJR-6iHmbmBFG7KUgDzLHLk7ueaDvDRJhOQRdmHltlKPDPQheoqOqYtQrsGkaZQcz6GNCKKjV2PHxCcpozIJgcMqgAUn",
            },
            preview_url: {
                stringValue:
                    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
            },
            author: { stringValue: "Claire Dupont" },
            narrator: { stringValue: "Marc Lavoine" },
            tags: {
                arrayValue: {
                    values: [
                        { stringValue: "Aventure" },
                        { stringValue: "Fantastique" },
                        { stringValue: "Magie" },
                        { stringValue: "Famille" },
                    ],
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
        console.log("\n✅ Histoire audio insérée avec succès !");
        console.log(`   → Document    : ${result.name}`);
        console.log("   → Titre       : Le mystère de la forêt enchantée");
        console.log("   → Prix        : 4,90 €");
        console.log("   → Durée       : 15 minutes");
        console.log("   → Âge         : 3 à 6 ans");
        console.log("   → Auteur      : Claire Dupont");
        console.log("   → Narrateur   : Marc Lavoine");
        console.log("   → Tags        : Aventure, Fantastique, Magie, Famille");
        console.log("\n🔗 Testez la page : http://localhost:3000/audios/?id=mystere-foret-enchantee");
    } else {
        const error = await resp.json();
        console.error("❌ Erreur Firestore :", JSON.stringify(error, null, 2));
        process.exit(1);
    }
}

seed();
