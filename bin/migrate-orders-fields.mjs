import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import readline from "readline";

// Configuration de Firebase Admin
function initAdmin() {
    if (getApps().length > 0) return getApps()[0];

    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

    if (!projectId || !clientEmail || !privateKey) {
        console.warn("⚠️ Variables d'environnement Firebase manquantes.");
        return initializeApp();
    }

    return initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
    });
}

initAdmin();
const db = getFirestore();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function runMigration() {
    console.log("🔍 Début de l'analyse de la collection 'orders'...");
    const snapshot = await db.collection("orders").get();

    console.log(`📦 ${snapshot.size} documents trouvés.`);

    const updates = [];
    let skipped = 0;

    snapshot.forEach(doc => {
        const data = doc.data();
        let needsUpdate = false;
        const updateData = {};

        if (data.created_at !== undefined && data.createdAt === undefined) {
            updateData.createdAt = data.created_at;
            needsUpdate = true;
        }

        if (data.total_amount !== undefined && data.amount === undefined) {
            updateData.amount = data.total_amount;
            needsUpdate = true;
        }

        if (needsUpdate) {
            updates.push({ ref: doc.ref, data: updateData });
        } else {
            skipped++;
        }
    });

    console.log(`\n📊 Résumé de l'analyse :`);
    console.log(`- Total de documents traités : ${snapshot.size}`);
    console.log(`- Documents à modifier : ${updates.length}`);
    console.log(`- Documents ignorés (déjà à jour) : ${skipped}`);

    if (updates.length === 0) {
        console.log("\n✅ Aucune migration nécessaire. Fin du script.");
        process.exit(0);
    }

    rl.question("\n⚠️ Tapez 'OUI' pour confirmer la migration : ", async (answer) => {
        if (answer !== "OUI") {
            console.log("❌ Migration annulée.");
            process.exit(0);
        }

        console.log("🚀 Lancement de la migration par lots (batches)...");

        let batch = db.batch();
        let opsCount = 0;
        let totalUpdated = 0;

        for (const update of updates) {
            batch.update(update.ref, update.data);
            opsCount++;

            if (opsCount === 500) {
                await batch.commit();
                totalUpdated += opsCount;
                console.log(`✅ Batch commité : ${totalUpdated} / ${updates.length}`);
                batch = db.batch();
                opsCount = 0;
            }
        }

        if (opsCount > 0) {
            await batch.commit();
            totalUpdated += opsCount;
            console.log(`✅ Dernier batch commité : ${totalUpdated} / ${updates.length}`);
        }

        console.log("\n🎉 Migration terminée avec succès !");
        console.log(`- Documents modifiés : ${totalUpdated}`);
        process.exit(0);
    });
}

runMigration().catch(error => {
    console.error("❌ Erreur inattendue :", error);
    process.exit(1);
});
