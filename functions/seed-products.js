#!/usr/bin/env node

// =============================================
// Script de Seed — Catalogue Produits naaya
// =============================================
// Déclare les produits officiels naaya pour Firestore :
// 1. La Boîte à Histoires naaya (Paiement intégral : 69,99 €)
// 2. Acompte réservation naaya (Versement initial : 30,00 €)
// Utilise l'API REST Firestore avec le refresh token de Firebase CLI.
// =============================================

const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

// ── 1. Récupérer le refresh token Firebase CLI ──

const { getFirebaseAccessToken } = require("./utils/getFirebaseAccessToken");

async function getAccessToken() {
    return await getFirebaseAccessToken();
}

// ── 2. Déclaration du catalogue produit officiel ──

const PRODUCTS_TO_SEED = [
    {
        docId: "boite-histoire-naaya",
        label: "La Boîte à Histoires naaya (Paiement intégral)",
        fields: {
            slug: { stringValue: "boite-histoire-naaya" },
            name: { stringValue: "La Boîte à Histoires naaya" },
            price: { doubleValue: 69.99 },
            stock_quantity: { integerValue: "1000" },
            description: {
                stringValue:
                    "Conteur d'histoires interactif, sans écran et sans ondes pour les enfants de 3 à 10 ans. Fabriqué en France.",
            },
            category: { stringValue: "Éducatif / Sans écran" },
            main_image: { stringValue: "https://my-naaya.com/assets/header-child.webp" },
            gallery: { arrayValue: { values: [] } },
            pedagogical_features: {
                mapValue: {
                    fields: {
                        mental_imagery: { booleanValue: true },
                        cognitive_focus: { booleanValue: true },
                        language_acquisition: { booleanValue: true },
                        emotional_intelligence: { booleanValue: true },
                        digital_detox: { booleanValue: true },
                    },
                },
            },
            characteristics: {
                mapValue: {
                    fields: {
                        autonomie: { stringValue: "8h" },
                        capacite: { stringValue: "10 histoires" },
                        age: { stringValue: "3-10 ans" },
                    },
                },
            },
            created_at: { timestampValue: new Date().toISOString() },
            updated_at: { timestampValue: new Date().toISOString() },
        },
    },
    {
        docId: "acompte-boite-naaya",
        label: "Acompte réservation - La boîte à histoires naaya (30 €)",
        fields: {
            slug: { stringValue: "acompte-boite-naaya" },
            name: { stringValue: "Acompte réservation - La boîte à histoires naaya (30 €)" },
            price: { doubleValue: 30.00 },
            stock_quantity: { integerValue: "1000" },
            description: {
                stringValue:
                    "Acompte de réservation prioritaire pour la boîte à histoires naaya sans écran et sans ondes (30 € versés à la commande, solde manuel de 39,99 € appelé avant expédition selon CGV art. 5).",
            },
            category: { stringValue: "Réservation / Précommande" },
            main_image: { stringValue: "https://firebasestorage.googleapis.com/v0/b/naaya-landing-page-v37b8.firebasestorage.app/o/Page%20Boutique%2Fnaaya-boutique.webp?alt=media&token=3b8869b3-ffef-4c5d-80d4-79d376e83d54" },
            gallery: { arrayValue: { values: [] } },
            pedagogical_features: {
                mapValue: {
                    fields: {
                        mental_imagery: { booleanValue: true },
                        cognitive_focus: { booleanValue: true },
                        language_acquisition: { booleanValue: true },
                        emotional_intelligence: { booleanValue: true },
                        digital_detox: { booleanValue: true },
                    },
                },
            },
            characteristics: {
                mapValue: {
                    fields: {
                        autonomie: { stringValue: "8h" },
                        capacite: { stringValue: "10 histoires" },
                        age: { stringValue: "3-10 ans" },
                        type: { stringValue: "acompte" },
                        solde_restant: { stringValue: "39.99 €" },
                    },
                },
            },
            created_at: { timestampValue: new Date().toISOString() },
            updated_at: { timestampValue: new Date().toISOString() },
        },
    },
];

// ── 3. Insérer les documents via l'API REST Firestore ──

async function seed() {
    console.log("🌱 Début de la synchronisation des produits naaya...\n");

    const accessToken = await getAccessToken();
    console.log("🔑 Access token obtenu avec succès.");

    const projectId = "naaya-landing-page-v37b8";

    for (const prod of PRODUCTS_TO_SEED) {
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/products?documentId=${prod.docId}`;
        const body = { fields: prod.fields };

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
            console.log(`\n✅ Produit inséré : ${prod.label}`);
            console.log(`   → Document : ${result.name}`);
            console.log(`   → Prix     : ${prod.fields.price.doubleValue} €`);
        } else {
            const error = await resp.json();
            console.error(`❌ Erreur Firestore pour ${prod.docId} :`, JSON.stringify(error, null, 2));
        }
    }
}

// Ne pas exécuter automatiquement en import de module
if (require.main === module) {
    seed();
}
