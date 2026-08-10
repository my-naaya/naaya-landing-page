const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const configPath = path.join(require("os").homedir(), ".config", "configstore", "firebase-tools.json");
let refreshToken;
try {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    refreshToken = config.tokens?.refresh_token;
} catch (err) {
    console.error("❌ Token Firebase CLI introuvable :", err.message);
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

const audios = [
    {
        id: "l-odyssee-des-etoiles",
        title: "L'ySssée DES éToilES",
        desc: "Un voyage incroyable à travers la galaxie pour trouver une planète mystérieuse.",
        duration: "22 minutes",
        univers: "EsPace",
        age: "5 à 8 ans",
        cover: "https://lh3.googleusercontent.com/aida-public/AB6AXuDxC3gY0vR532rO7Hh9i7X8Qh3yR1JpXp9T-wY31s_6T0TfZ1Q5yPqZy2_H13J846J_tP3V3U1Fj77y1_O5L_Z2XJ2H5L6M9R3Z2T1YF_O50kP5Y9H2Z1Z3X7Q_Z34X",
        price: 5.90
    },
    {
        id: "le-secret-du-pharaon",
        title: "Le secret DU Pharaon",
        desc: "Une enquête palpitante au cœur de l'Égypte antique au milieu des pyramides.",
        duration: "18 minutes",
        univers: "Histoire",
        age: "6 à 9 ans",
        cover: "https://lh3.googleusercontent.com/aida-public/AB6AXuD-TzM1K2H1X9V3O5T0Q3P7U5Z2X7L1M3H5T4M2Y7Z3P1V5X3T8M5X2U1M1T5Q3Z3X7Y2U1Z5X4T8X7L9T5Z2Q1M5P0V1Q1T0P4H3T1L2Z9Q3Y4T5U0H2Y1X1O",
        price: 4.50
    },
    {
        id: "la-maison-aux-100-portes",
        title: "la mAISon aux 100 portes",
        desc: "Chaque porte cache un monde différent. Oserez-vous toutes les ouvrir ?",
        duration: "30 minutes",
        univers: "mySTère",
        age: "7 à 10 ans",
        cover: "https://lh3.googleusercontent.com/aida-public/AB6AXuD--nxdroyjpbejegdvg87UlJga9b6bxwBpuWXsJJeRbeofixgS_apV3oDSdlaMyB0f8jT33YsRaXVgdPMoVjiXpKzif2albrZAUrrdbkxx3v77VZG4tYZTST9OY9blYVSfHF2gF0bH8TFgtp1YuVufRRm7_DJuG5wa7ZMAHyk8iVeZvSa1wJR-6iHmbmBFG7KUgDzLHLk7ueaDvDRJhOQRdmHltlKPDPQheoqOqYtQrsGkaZQcz6GNCKKjV2PHxCcpozIJgcMqgAUn",
        price: 6.90
    }
];

async function seedMultiple() {
    const accessToken = await getAccessToken();
    const projectId = "naaya-landing-page-v37b8";

    for (const audio of audios) {
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/audios/${audio.id}`;
        const body = {
            fields: {
                slug: { stringValue: audio.id },
                title: { stringValue: audio.title },
                price: { doubleValue: audio.price },
                description: { stringValue: audio.desc },
                duration: { stringValue: audio.duration },
                univers: { stringValue: audio.univers },
                age: { stringValue: audio.age },
                cover_image: { stringValue: audio.cover || "https://fakeimg.pl/400x600/bg-naaya-cream/text-naaya-green" },
                preview_url: { stringValue: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
                author: { stringValue: "Inconnu" },
                narrator: { stringValue: "A. Narrateur" },
                created_at: { timestampValue: new Date().toISOString() },
                updated_at: { timestampValue: new Date().toISOString() },
            }
        };

        // PATCH permet la mise à jour (upsert) si le document existe
        const resp = await fetch(url + "?updateMask.fieldPaths=title&updateMask.fieldPaths=univers", {
            method: "PATCH",
            headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        if(resp.ok) console.log(`✅ Mis à jour: ${audio.title}`);
        else console.error(`❌ Erreur:`, await resp.json());
    }
}

seedMultiple();
