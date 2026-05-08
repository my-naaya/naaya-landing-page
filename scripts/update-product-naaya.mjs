import admin from "firebase-admin";
import readline from "readline";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// =============================================
// Script de mise à jour — Produit naaya
// =============================================
// Usage : node scripts/update-product-naaya.mjs
// Ce script enrichit le document existant avec les
// champs nécessaires pour l'affichage complet de
// la page produit.
// =============================================

// Initialisation de l'Admin SDK avec support du .env.local
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "../.env.local");

if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf8");
    envContent.split(/\r?\n/).forEach(line => {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (match) {
            const key = match[1];
            let value = match[2] || "";
            // Nettoyage des guillemets et des \n littéraux
            value = value.replace(/^(['"])(.*)\1$/, '$2').replace(/\\n/g, "\n");
            process.env[key] = value;
        }
    });
}

if (!admin.apps.length) {
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "naaya-landing-page-v37b8";

    if (privateKey && clientEmail) {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId,
                clientEmail,
                privateKey,
            }),
        });
    } else {
        // Fallback sur les credentials par défaut du système
        admin.initializeApp({
            projectId,
        });
    }
}

const db = admin.firestore();

// Les nouvelles données à ajouter/mettre à jour
const updates = {
    type: 'storybox',
    audio_samples: [
        {
            title: "Le voyage de petit Renard au Japon",
            duration: "05:30",
            genre: "Éveil & Nature"
        },
        {
            title: "L'arbre aux mille couleurs du Sénégal",
            duration: "08:15",
            genre: "Conte Multiculturel"
        },
        {
            title: "Mélodie sous les étoiles boréales",
            duration: "12:00",
            genre: "Berceuse & Sommeil"
        }
    ],
    benefits: [
        {
            icon: "public",
            title: "Ouverture au monde",
            text: "Des contes et des musiques issus de diverses cultures pour nourrir l'imaginaire et la curiosité des enfants."
        },
        {
            icon: "psychology",
            title: "Développement cognitif",
            text: "L'écoute active sans écran favorise la concentration, la créativité et le développement du langage."
        },
        {
            icon: "nightlight",
            title: "Rituels apaisants",
            text: "Des histoires douces idéales pour instaurer des moments calmes et accompagner le coucher en toute sérénité."
        }
    ],
    seo: {
        title: "La Boîte à Histoires naaya | Éducative, Sans Écran et Éco-conçue",
        description: "Découvrez naaya, la conteuse audio qui éveille l'imagination des enfants de 3 à 10 ans. 100% sans ondes, multiculturelle et fabriquée en France.",
        image: "https://my-naaya.com/assets/header-child.webp",
        index: true
    },
    updated_at: admin.firestore.FieldValue.serverTimestamp(),
};

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function runUpdate() {
    try {
        console.log("🔍 Recherche du produit avec slug == 'boite-histoire-naaya'...");
        
        const productsRef = db.collection("products");
        const snapshot = await productsRef.where("slug", "==", "boite-histoire-naaya").get();
        
        if (snapshot.empty) {
            console.log("❌ Aucun produit trouvé avec ce slug.");
            process.exit(0);
        }

        const docToUpdate = snapshot.docs[0];
        console.log(`✅ Produit trouvé : ID document [${docToUpdate.id}]`);
        console.log("\nValeurs à mettre à jour :");
        console.log(JSON.stringify(updates, null, 2));

        rl.question('\n⚠️ Êtes-vous sûr de vouloir appliquer cette mise à jour ? Tapez "OUI" pour confirmer : ', async (answer) => {
            if (answer.trim() === "OUI") {
                console.log("\n⏳ Mise à jour en cours...");
                await productsRef.doc(docToUpdate.id).update(updates);
                console.log("🎉 Mise à jour terminée avec succès !");
            } else {
                console.log("🚫 Mise à jour annulée par l'utilisateur.");
            }
            rl.close();
            process.exit(0);
        });
    } catch (error) {
        console.error("❌ Erreur lors de la mise à jour :", error);
        rl.close();
        process.exit(1);
    }
}

runUpdate();
