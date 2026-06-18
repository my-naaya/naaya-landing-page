import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "../.env.local");

try {
    const envContent = readFileSync(envPath, "utf8");
    const regex = /^([^#=]+)=(.*)$/gm;
    let match;
    while ((match = regex.exec(envContent)) !== null) {
        const key = match[1].trim();
        let value = match[2].trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        value = value.replace(/\\n/g, "\n");
        process.env[key] = value;
    }
} catch (e) {}

function initAdmin() {
    if (getApps().length > 0) return getApps()[0];
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
    return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

initAdmin();
const db = getFirestore();

async function checkAudio() {
    console.log("--- Recherche par ID 'l-odyssee-des-etoiles' ---");
    const docSnap = await db.collection("audios").doc("l-odyssee-des-etoiles").get();
    if (docSnap.exists) {
        console.log("Trouvé par ID ! Data:", docSnap.data());
    } else {
        console.log("Non trouvé par ID.");
    }

    console.log("\n--- Recherche par champ 'slug' == 'l-odyssee-des-etoiles' ---");
    const querySnap = await db.collection("audios").where("slug", "==", "l-odyssee-des-etoiles").get();
    if (!querySnap.empty) {
        querySnap.forEach(d => console.log(`Trouvé par slug ! ID: ${d.id}, Data:`, d.data()));
    } else {
        console.log("Non trouvé par champ slug.");
    }
}

checkAudio();
