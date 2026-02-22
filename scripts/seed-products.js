#!/usr/bin/env node

// =============================================
// Script de Seed — Premier Produit naaya
// =============================================
// Usage : node scripts/seed-products.js
//
// Ce script utilise l'Admin SDK Firebase pour insérer
// le premier produit dans la collection "products".
// Il contourne les Firestore Rules (accès admin).
//
// Prérequis :
//   1. Être authentifié via `firebase login`
//   2. Avoir le projet Firebase sélectionné (`firebase use --add`)
//   3. Ou définir la variable GOOGLE_APPLICATION_CREDENTIALS
//      pointant vers un fichier de clé de service account.
// =============================================

const admin = require("firebase-admin");

// Initialise l'Admin SDK
// Si exécuté depuis un environnement où `firebase login` est actif,
// l'initialisation par défaut suffit.
admin.initializeApp({
    projectId: "naaya-landing-page-v37b8",
});

const db = admin.firestore();

// ── Données du premier produit ────────────────

const boiteNaaya = {
    slug: "boite-naaya",
    name: "Boîte à histoires naaya",
    price: 69.99,
    stock_quantity: 100,
    description:
        "La première boîte à histoires bio-sourcée et fabriquée en France. " +
        "Conteuse audio sans écran et sans ondes, éco-conçue pour les enfants de 3 à 8 ans. " +
        "Histoires calmes, éveil musical et découverte du monde. " +
        "Matériaux recyclés et bio-sourcés, boîtier robuste pensé pour durer.",
    main_image: "https://my-naaya.com/assets/header-child.webp",
    gallery: [
        // Ajoute ici les URLs des images supplémentaires
        // quand elles seront disponibles
    ],
    pedagogical_features: {
        mental_imagery: true,       // Imagination via histoires audio
        cognitive_focus: true,      // Concentration et écoute active
        language_acquisition: true, // Vocabulaire et compréhension orale
        emotional_intelligence: true, // Gestion des émotions par les contes
        digital_detox: true,        // Alternative sans écran
    },
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    updated_at: admin.firestore.FieldValue.serverTimestamp(),
};

// ── Insertion ─────────────────────────────────

async function seed() {
    try {
        console.log("🌱 Insertion du produit « Boîte à histoires naaya »...");

        // Utilise le slug comme ID de document pour un accès facile
        const docRef = db.collection("products").doc("boite-naaya");
        await docRef.set(boiteNaaya);

        console.log("✅ Produit inséré avec succès !");
        console.log(`   → Document ID : ${docRef.id}`);
        console.log(`   → Collection  : products`);
        console.log(`   → Prix        : ${boiteNaaya.price}€`);
    } catch (error) {
        console.error("❌ Erreur lors de l'insertion :", error.message);
        process.exit(1);
    }
}

seed();
