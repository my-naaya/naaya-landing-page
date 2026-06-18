#!/usr/bin/env node

// =============================================
// Script de Seed — Premier Produit naaya
// =============================================
// Usage : node scripts/seed-products.js
//
// Ce script utilise l'Admin SDK Firebase pour insérer
// le premier produit dans la collection "products".
// Il contourne les Firestore Rules (accès admin).
// =============================================

const admin = require("firebase-admin");

// Initialise l'Admin SDK avec le projet naaya
admin.initializeApp({
    projectId: "naaya-landing-page-v37b8",
});

const db = admin.firestore();

// ── Données du premier produit ────────────────

const boiteNaaya = {
    slug: "boite-histoire-naaya",
    name: "La Boîte à Histoires naaya",
    price: 69.99,
    stock_quantity: 1000,
    description:
        "Conteur d'histoires interactif, sans écran et sans ondes pour " +
        "les enfants de 3 à 10 ans. Fabriqué en France.",
    category: "Éducatif / Sans écran",
    main_image: "https://my-naaya.com/assets/header-child.webp",
    gallery: [],
    pedagogical_features: {
        mental_imagery: true,
        cognitive_focus: true,
        language_acquisition: true,
        emotional_intelligence: true,
        digital_detox: true,
    },
    characteristics: {
        autonomie: "8h",
        capacite: "10 histoires",
        age: "3-10 ans",
    },
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    updated_at: admin.firestore.FieldValue.serverTimestamp(),
};

// ── Insertion ─────────────────────────────────

async function seed() {
    try {
        console.log("🌱 Insertion du produit « La Boîte à Histoires naaya »...");

        // Utilise le slug comme ID de document
        const docRef = db.collection("products").doc("boite-histoire-naaya");
        await docRef.set(boiteNaaya);

        console.log("✅ Produit inséré avec succès !");
        console.log(`   → Document ID : ${docRef.id}`);
        console.log(`   → Collection  : products`);
        console.log(`   → Nom         : ${boiteNaaya.name}`);
        console.log(`   → Prix        : ${boiteNaaya.price}€`);
        console.log(`   → Stock       : ${boiteNaaya.stock_quantity}`);
        console.log(`   → Catégorie   : ${boiteNaaya.category}`);
    } catch (error) {
        console.error("❌ Erreur lors de l'insertion :", error.message);
        process.exit(1);
    }
}

seed();
