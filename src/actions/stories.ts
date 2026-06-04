"use server";

import { getAdminFirestore } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

interface StoryRequestData {
    firstName: string;
    email: string;
    theme: string;
    culture: string;
    source: string;
}

/**
 * Enregistre une demande d'histoire de l'Atelier des Histoires dans Firestore.
 * S'exécute côté serveur pour une sécurité maximale.
 */
export async function saveStoryRequestAction(data: StoryRequestData) {
    try {
        // 1. Validation de la présence des champs requis
        if (!data.firstName || !data.email || !data.theme || !data.culture) {
            throw new Error("Champs obligatoires manquants.");
        }

        // 2. Nettoyage et validation de la longueur des données (limitation anti-DoS)
        const firstNameClean = data.firstName.trim();
        const emailClean = data.email.trim();
        const themeClean = data.theme.trim();
        const cultureClean = data.culture.trim();
        const sourceClean = (data.source || "website").trim();

        if (firstNameClean.length > 100 || themeClean.length > 150 || cultureClean.length > 100) {
            throw new Error("La longueur d'un ou plusieurs champs dépasse la limite autorisée.");
        }

        // Validation simple du format de l'e-mail
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailClean) || emailClean.length > 150) {
            throw new Error("Format d'e-mail invalide.");
        }

        const db = getAdminFirestore();
        const storiesCollection = db.collection("Home_stories");

        await storiesCollection.add({
            firstName: firstNameClean,
            email: emailClean,
            theme: themeClean,
            culture: cultureClean,
            source: sourceClean,
            createdAt: FieldValue.serverTimestamp(),
        });

        console.info(`[Stories Action] Demande d'histoire enregistrée avec succès pour ${emailClean}`);
        return { success: true };
    } catch (error: any) {
        console.error("[Stories Action] Erreur d'enregistrement :", error);
        return { success: false, error: error.message || "Erreur serveur." };
    }
}
