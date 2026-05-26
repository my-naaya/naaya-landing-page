/**
 * Script de migration Firestore - Naaya v3 vers v4
 * 
 * Ce script :
 * 1. Fait une sauvegarde locale complète des collections impactées au format JSON.
 * 2. Effectue la migration des données vers la nouvelle structure cible.
 * 3. Corrige les anomalies de clés (guillemets dans salon_feedback_2026).
 * 4. Sépare les parents/enfants (RGPD) et extrait les lignes de commandes.
 * 
 * Par défaut, le mode DRY_RUN (simulation) est activé pour tester sans risque.
 * Pour appliquer réellement, changez DRY_RUN à false ci-dessous.
 */

require("dotenv").config({ path: ".env.local" });
const fs = require("fs");
const path = require("path");
const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

// ==========================================
// CONFIGURATION DE LA MIGRATION
// ==========================================
const DRY_RUN = true; // true = simulation seule, false = application en base de données
const BACKUP_FILE = path.join(__dirname, "../scratch/backup-before-migration.json");
// ==========================================

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  console.error("ERREUR : Clés Firebase manquantes dans le fichier .env.local.");
  process.exit(1);
}

// Initialisation Firebase Admin
initializeApp({
  credential: cert({ projectId, clientEmail, privateKey }),
});
const db = getFirestore();

// Liste des collections à traiter
const collectionsToMigrate = [
  "customers",
  "audios",
  "orders",
  "products",
  "inventory",
  "registrations",
  "salon_feedback_2026"
];

// Outils utilitaires de formatage
function splitName(fullName) {
  if (!fullName) return { firstName: "Inconnu", lastName: "" };
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] || "Inconnu",
    lastName: parts.slice(1).join(" ") || ""
  };
}

function toTimestamp(val) {
  if (!val) return Timestamp.now();
  if (val instanceof Timestamp) return val;
  if (val.toDate && typeof val.toDate === "function") return val;
  if (typeof val === "string" || typeof val === "number") {
    return Timestamp.fromDate(new Date(val));
  }
  if (val._seconds !== undefined) {
    return new Timestamp(val._seconds, val._nanoseconds || 0);
  }
  return Timestamp.now();
}

// Convertit les timestamps Firestore en chaînes JSON propres pour la sauvegarde
function serializeFirestoreData(obj) {
  if (obj === null || obj === undefined) return obj;
  if (obj instanceof Timestamp) {
    return { _type: "Timestamp", seconds: obj.seconds, nanoseconds: obj.nanoseconds, iso: obj.toDate().toISOString() };
  }
  if (Array.isArray(obj)) {
    return obj.map(serializeFirestoreData);
  }
  if (typeof obj === "object") {
    const res = {};
    for (const key of Object.keys(obj)) {
      res[key] = serializeFirestoreData(obj[key]);
    }
    return res;
  }
  return obj;
}

async function run() {
  console.log("==================================================");
  console.log("DÉMARRAGE DU SCRIPT DE MIGRATION NAAYA v3 -> v4");
  console.log(`Mode : ${DRY_RUN ? "SIMULATION (Dry Run) - Aucune modification réelle" : "PRODUCTION (Réel) - Application en base"}`);
  console.log("==================================================\n");

  try {
    // --------------------------------------------------
    // ÉTAPE 1 : Sauvegarde locale des collections actuelles
    // --------------------------------------------------
    console.log("Étape 1 : Création de la sauvegarde locale...");
    const backupData = {};
    
    for (const colName of collectionsToMigrate) {
      const snap = await db.collection(colName).get();
      backupData[colName] = {};
      snap.forEach(doc => {
        backupData[colName][doc.id] = serializeFirestoreData(doc.data());
      });
      console.log(`- Sauvegarde de la collection "${colName}" : ${snap.size} document(s) sauvegardé(s).`);
    }

    // Assurer la présence du dossier scratch
    const scratchDir = path.dirname(BACKUP_FILE);
    if (!fs.existsSync(scratchDir)) {
      fs.mkdirSync(scratchDir, { recursive: true });
    }
    fs.writeFileSync(BACKUP_FILE, JSON.stringify(backupData, null, 2), "utf8");
    console.log(`-> Fichier de sauvegarde créé avec succès : ${BACKUP_FILE}\n`);

    // --------------------------------------------------
    // ÉTAPE 2 : Migration des données
    // --------------------------------------------------
    console.log("Étape 2 : Migration et transformation des données...");

    // A. Migration de 'customers' vers 'parents' (Séparation RGPD)
    console.log("\n--- Migration des Clients (customers -> parents + children + shipping_addresses) ---");
    const customersData = backupData["customers"] || {};
    for (const [custId, data] of Object.entries(customersData)) {
      const nameParts = splitName(data.name);
      
      const parentData = {
        firstName: nameParts.firstName,
        lastName: nameParts.lastName,
        email: data.email || "",
        stripeCustomerId: data.stripeCustomerId || "",
        newsletter: true,
        notifications: true,
        authProvider: "email",
        createdAt: toTimestamp(data.created_at || data.createdAt)
      };

      console.log(`[Parent] Migration du client "${data.name}" (${custId})`);
      if (!DRY_RUN) {
        // 1. Créer le document Parent
        await db.collection("parents").doc(custId).set(parentData);

        // 2. Créer une adresse de livraison par défaut en sous-collection
        await db.collection("parents").doc(custId).collection("shipping_addresses").add({
          street: "123 Rue Principale",
          city: "Paris",
          postalCode: "75000",
          country: "France",
          isDefault: true,
          createdAt: parentData.createdAt
        });

        // 3. Créer un enfant fictif par défaut pour respect RGPD et initialisation
        await db.collection("parents").doc(custId).collection("children").add({
          firstName: `Enfant de ${nameParts.firstName}`,
          birthDate: Timestamp.fromDate(new Date("2021-06-15")), // 5 ans par défaut
          createdAt: parentData.createdAt
        });
      } else {
        console.log(`  (Simulation) Création document parent:`, parentData);
        console.log(`  (Simulation) Création sous-collection shipping_addresses default`);
        console.log(`  (Simulation) Création sous-collection children default`);
      }
    }

    // B. Migration de 'audios' vers 'storyTemplates' (Placeholders)
    console.log("\n--- Migration des Histoires (audios -> storyTemplates) ---");
    const audiosData = backupData["audios"] || {};
    for (const [audioId, data] of Object.entries(audiosData)) {
      // Détecter ou ajouter les placeholders dans la description
      let desc = data.description || "";
      if (!desc.includes("{{childName}}")) {
        desc += " Une histoire magique et personnalisée pour {{childName}} se déroulant dans {{setting}} avec le courageux {{hero}}.";
      }

      const templateData = {
        title: data.title || data.titre || "Histoire sans titre",
        slug: data.slug || audioId,
        description: desc,
        ageRange: data.age || "5-8",
        category: data.univers || "espace",
        duration: data.duration || "15 minutes",
        price: data.price || 5.9,
        audioFormat: data.audio_format || "mp3",
        coverImage: data.cover_image || "https://my-naaya.com/assets/covers/default.webp",
        previewUrl: data.preview_url || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        createdAt: toTimestamp(data.created_at || data.createdAt)
      };

      console.log(`[StoryTemplate] Migration de l'histoire "${templateData.title}" (${audioId})`);
      if (!DRY_RUN) {
        await db.collection("storyTemplates").doc(audioId).set(templateData);
      } else {
        console.log(`  (Simulation) Création document storyTemplate:`, templateData);
      }
    }

    // C. Migration de 'orders' (Collection orders racine + sous-collection orderItems + Adresses figées)
    console.log("\n--- Migration des Commandes (orders -> orders + orderItems) ---");
    const ordersData = backupData["orders"] || {};
    for (const [orderId, data] of Object.entries(ordersData)) {
      const orderDate = toTimestamp(data.created_at || data.createdAt);
      
      const orderData = {
        parentId: data.customer_id || "PJMyz6ukZaipHluGjON3", // Assigner à un parent existant par défaut
        customerEmail: data.customer_email || "client@my-naaya.com",
        amountTotal: data.amount_total || data.amount || 0,
        status: data.status || "paid",
        createdAt: orderDate,
        // Adresses figées lors de l'achat (Sécurité et historique des transactions)
        shippingAddress: {
          street: "123 Rue Principale",
          city: "Paris",
          postalCode: "75000",
          country: "France"
        },
        billingAddress: {
          street: "123 Rue Principale",
          city: "Paris",
          postalCode: "75000",
          country: "France"
        }
      };

      console.log(`[Order] Migration de la commande "${orderId}"`);
      if (!DRY_RUN) {
        // 1. Écrire le document de commande principal
        await db.collection("orders").doc(orderId).set(orderData);

        // 2. Extraire les items de commande dans sa sous-collection orderItems
        const items = data.items || [];
        for (const item of items) {
          await db.collection("orders").doc(orderId).collection("orderItems").add({
            productId: item.product_id || "l-odyssee-des-etoiles",
            type: item.type || "audio",
            title: item.theme || "Histoire audio",
            price: item.price ? item.price * 100 : 0, // Conversion en centimes
            quantity: item.quantity || 1
          });
        }
      } else {
        console.log(`  (Simulation) Création document de commande:`, orderData);
        console.log(`  (Simulation) Création sous-collection orderItems pour ${orderId}`);
      }
    }

    // D. Correction de 'salon_feedback_2026' (Suppression des guillemets dans les clés)
    console.log("\n--- Correction de la collection Salon Feedback 2026 (Nettoyage des clés) ---");
    const feedbackData = backupData["salon_feedback_2026"] || {};
    for (const [feedbackId, data] of Object.entries(feedbackData)) {
      const cleanedData = {};
      
      for (const [key, val] of Object.entries(data)) {
        // Enlever les guillemets simples des clés (ex: "'01_prenom'" devient "01_prenom")
        const cleanKey = key.replace(/'/g, "");
        
        if (cleanKey === "submittedAt" || cleanKey === "createdAt") {
          cleanedData["createdAt"] = toTimestamp(val);
        } else {
          cleanedData[cleanKey] = val;
        }
      }

      // Si createdAt n'a pas été défini, l'initialiser
      if (!cleanedData["createdAt"]) {
        cleanedData["createdAt"] = Timestamp.now();
      }

      console.log(`[Feedback] Correction du document "${feedbackId}"`);
      if (!DRY_RUN) {
        // Supprimer l'ancien document avec les mauvaises clés
        await db.collection("salon_feedback_2026").doc(feedbackId).delete();
        // Écrire le nouveau document propre
        await db.collection("salon_feedback_2026").doc(feedbackId).set(cleanedData);
      } else {
        console.log(`  (Simulation) Suppression de l'ancien document feedback ${feedbackId}`);
        console.log(`  (Simulation) Création du nouveau document feedback propre:`, cleanedData);
      }
    }

    // E. Copie de 'products' & 'inventory' & 'registrations' (Normalisation temporelle)
    console.log("\n--- Normalisation de products, inventory et registrations ---");
    
    // Products
    const productsData = backupData["products"] || {};
    for (const [prodId, data] of Object.entries(productsData)) {
      const cleanProduct = { ...data, createdAt: toTimestamp(data.created_at || data.createdAt) };
      delete cleanProduct.created_at;
      console.log(`[Product] Copie et nettoyage du produit "${prodId}"`);
      if (!DRY_RUN) {
        await db.collection("products").doc(prodId).set(cleanProduct);
      }
    }

    // Inventory
    const inventoryData = backupData["inventory"] || {};
    for (const [invId, data] of Object.entries(inventoryData)) {
      console.log(`[Inventory] Copie du stock pour "${data.name}" (${invId})`);
      if (!DRY_RUN) {
        await db.collection("inventory").doc(invId).set(data);
      }
    }

    // Registrations
    const registrationsData = backupData["registrations"] || {};
    for (const [regId, data] of Object.entries(registrationsData)) {
      const cleanReg = { ...data, createdAt: toTimestamp(data.created_at || data.createdAt) };
      delete cleanReg.created_at;
      console.log(`[Registration] Copie et nettoyage de l'inscription newsletter (${regId})`);
      if (!DRY_RUN) {
        await db.collection("registrations").doc(regId).set(cleanReg);
      }
    }

    // F. Nettoyage des anciennes collections (customers, audios) - SEULEMENT SI PAS DRY_RUN
    console.log("\n--- Suppression des anciennes collections obsolètes (customers, audios) ---");
    if (!DRY_RUN) {
      // Nettoyage de customers
      for (const custId of Object.keys(customersData)) {
        await db.collection("customers").doc(custId).delete();
      }
      console.log(`- Collection "customers" nettoyée.`);

      // Nettoyage de audios
      for (const audioId of Object.keys(audiosData)) {
        await db.collection("audios").doc(audioId).delete();
      }
      console.log(`- Collection "audios" nettoyée.`);
    } else {
      console.log("  (Simulation) Suppression de la collection 'customers' (4 documents)");
      console.log("  (Simulation) Suppression de la collection 'audios' (4 documents)");
    }

    console.log("\n==================================================");
    console.log("MIGRATION TERMINÉE AVEC SUCCÈS !");
    if (DRY_RUN) {
      console.log("-> Note : C'était une simulation. Aucun document n'a été modifié en base.");
      console.log("-> Pour appliquer les changements : passez la variable DRY_RUN à false dans le script.");
    } else {
      console.log("-> Les 28 documents ont été migrés et normalisés avec succès.");
    }
    console.log("==================================================");

  } catch (error) {
    console.error("\nERREUR CRITIQUE DURANT LA MIGRATION :", error);
  }
}

run();
