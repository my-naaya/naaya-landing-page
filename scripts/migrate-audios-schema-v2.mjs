// =============================================
// Script de migration : Schéma AudioStory v2
// Collection Firestore : audios
// =============================================
//
// Ce script AJOUTE les nouveaux champs aux documents existants
// SANS écraser les champs déjà présents.
//
// Usage :
//   node scripts/migrate-audios-schema-v2.mjs
//
// Prérequis :
//   - Les variables d'environnement Firebase Admin doivent être
//     configurées dans .env.local
//   - npm install dotenv (si pas déjà installé)
// =============================================

import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { createInterface } from "readline";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

// Chargement des variables d'environnement depuis .env.local
// On lit et parse manuellement pour gérer correctement les clés multiligne PEM
const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "../.env.local");

try {
    const envContent = readFileSync(envPath, "utf8");
    
    // Parser compatible avec les valeurs multilignes entre guillemets
    // ex: FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE..."
    const regex = /^([^#=]+)=(.*)$/gm;
    let match;
    while ((match = regex.exec(envContent)) !== null) {
        const key = match[1].trim();
        let value = match[2].trim();
        // Suppression des guillemets englobants si présents
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        // Conversion des \n échappés en vrais sauts de ligne (clé PEM)
        value = value.replace(/\\n/g, "\n");
        process.env[key] = value;
    }
    console.log("✅ Variables d'environnement chargées depuis .env.local");
} catch {
    console.warn("⚠️  .env.local non trouvé — utilisation des variables d'environnement système.");
}

// ── Initialisation Firebase Admin ─────────────────────
function initAdmin() {
    if (getApps().length > 0) return getApps()[0];

    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

    if (!projectId || !clientEmail || !privateKey) {
        console.error("❌ Variables Firebase Admin manquantes (PROJECT_ID, CLIENT_EMAIL, PRIVATE_KEY).");
        console.error("   Vérifiez votre fichier .env.local.");
        process.exit(1);
    }

    console.log(`🔥 Connexion au projet Firebase : ${projectId}`);
    return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

initAdmin();
const db = getFirestore();

// ── Valeurs par défaut pour les nouveaux champs ────────
// Ces valeurs sont des "valeurs sûres" — elles peuvent être
// mises à jour manuellement dans la console Firebase ou via
// un autre script une fois la migration effectuée.
const DEFAULT_VALUES = {
    // Catalogue & CMS
    status: "published",      // On considère que tout ce qui est en base est publié
    is_featured: false,
    is_free: false,

    // SEO — sera à personnaliser par histoire dans la console Firebase
    seo: {
        title: "",            // À remplir manuellement dans la console Firebase
        description: "",      // À remplir manuellement dans la console Firebase
        keywords: [],
    },

    // E-commerce
    compare_at_price: null,   // null = pas de promotion active (NE PAS utiliser 0)
    currency: "EUR",
    purchase_type: "buy_once",

    // Contenu audio
    language: "fr",
    audio_format: "mp3",
    file_size_kb: 0,          // À mettre à jour quand les vrais fichiers audio sont uploadés
    full_audio_url: "",       // ⚠️ URL sécurisée — à ne jamais exposer côté client

    // Taxonomie
    category: "conte",        // Valeur par défaut — à personnaliser par histoire
    themes: [],               // Ex: ["courage", "amitié"] — à remplir dans la console

    // Identifiant standard
    isrc: "",                 // À générer quand les histoires sont distribuées sur d'autres plateformes

    // Performance NoSQL
    reviews_summary: {
        average_rating: 0,
        total_count: 0,
    },
    play_count: 0,

    // Relations cross-sell
    related_stories: [],
    box_ids: ["boite-histoire-naaya"], // La boîte Naaya contient toutes les histoires par défaut
};

// ── Champs déjà présents dans les documents existants ─
// Ces champs NE SERONT PAS modifiés par ce script.
const EXISTING_FIELDS = [
    "age", "author", "cover_image", "created_at", "description",
    "duration", "narrator", "preview_url", "price", "slug",
    "title", "univers", "updated_at", "tags",
];

// ── Logique de migration ────────────────────────────────
async function runMigration() {
    console.log("\n🔍 Analyse de la collection 'audios'...\n");
    const snapshot = await db.collection("audios").get();

    if (snapshot.empty) {
        console.log("📭 La collection 'audios' est vide. Rien à migrer.");
        process.exit(0);
    }

    console.log(`📦 ${snapshot.size} document(s) trouvé(s).\n`);

    const updates = [];

    snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const missingFields = {};

        // On ne rajoute QUE les champs qui n'existent pas encore dans le document
        for (const [field, defaultValue] of Object.entries(DEFAULT_VALUES)) {
            if (data[field] === undefined) {
                missingFields[field] = defaultValue;
            }
        }

        // On s'assure que le champ `tags` existe (tableau vide si absent)
        if (data.tags === undefined) {
            missingFields.tags = [];
        }

        // On note aussi la date de mise à jour
        if (Object.keys(missingFields).length > 0) {
            missingFields.updated_at = FieldValue.serverTimestamp();
            updates.push({
                ref: docSnap.ref,
                id: docSnap.id,
                data: missingFields,
                missingCount: Object.keys(missingFields).length,
            });
        }
    });

    // ── Rapport avant migration ──────────────────────
    console.log("📊 Rapport d'analyse :");
    console.log(`   - Documents à mettre à jour : ${updates.length}`);
    console.log(`   - Documents déjà à jour     : ${snapshot.size - updates.length}\n`);

    if (updates.length === 0) {
        console.log("✅ Tous les documents sont déjà à jour. Fin du script.");
        process.exit(0);
    }

    updates.forEach((u) => {
        console.log(`   📝 "${u.id}" — ${u.missingCount} champ(s) à ajouter :`);
        Object.keys(u.data)
            .filter((k) => k !== "updated_at")
            .forEach((k) => console.log(`      + ${k}`));
    });

    // ── Demande de confirmation ──────────────────────
    const rl = createInterface({ input: process.stdin, output: process.stdout });

    rl.question(
        "\n⚠️  ATTENTION : Cette opération va modifier les documents Firestore en PRODUCTION.\n    Tapez 'OUI' pour confirmer la migration : ",
        async (answer) => {
            rl.close();

            if (answer.trim() !== "OUI") {
                console.log("\n❌ Migration annulée par l'utilisateur.");
                process.exit(0);
            }

            console.log("\n🚀 Démarrage de la migration par lots (batch)...\n");

            // Firestore limite à 500 opérations par batch
            let batch = db.batch();
            let opsCount = 0;
            let totalUpdated = 0;

            for (const update of updates) {
                // merge: true pour ne pas écraser les champs existants
                batch.set(update.ref, update.data, { merge: true });
                opsCount++;

                if (opsCount === 500) {
                    await batch.commit();
                    totalUpdated += opsCount;
                    console.log(`   ✅ Batch commité : ${totalUpdated} / ${updates.length}`);
                    batch = db.batch();
                    opsCount = 0;
                }
            }

            // Dernier batch (s'il reste des opérations)
            if (opsCount > 0) {
                await batch.commit();
                totalUpdated += opsCount;
            }

            console.log(`\n🎉 Migration terminée avec succès !`);
            console.log(`   - ${totalUpdated} document(s) mis à jour.`);
            console.log(`\n📋 Étapes suivantes recommandées :`);
            console.log(`   1. Ouvrez la console Firebase Firestore.`);
            console.log(`   2. Pour chaque histoire, renseignez les champs SEO (seo.title, seo.description).`);
            console.log(`   3. Définissez les 'themes' de chaque histoire (ex: ["courage", "amitié"]).`);
            console.log(`   4. Mettez à jour 'full_audio_url' quand les fichiers audio sont uploadés sur Firebase Storage.`);
            console.log(`   5. Assignez un code 'isrc' si vous distribuez sur des plateformes tierces.\n`);

            process.exit(0);
        }
    );
}

runMigration().catch((error) => {
    console.error("\n❌ Erreur inattendue :", error);
    process.exit(1);
});
