"use server";

import { getAdminFirestore } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

interface FeedbackData {
    firstname: string;
    email: string;
    concept: string;
    easeOfUse: string;
    usageFrequency: string;
    reason: string;
    improvement: string;
    firstReaction: string;
    source?: string;
}

interface LeadData {
    email: string;
    firstName: string;
    source: string;
}

/**
 * Enregistre les retours d'enquête du salon dans Firestore via le SDK d'administration sécurisé.
 */
export async function submitFeedbackAction(data: FeedbackData) {
    try {
        if (!data.firstname || !data.email || !data.concept || !data.easeOfUse || !data.usageFrequency) {
            throw new Error("Champs obligatoires manquants.");
        }

        const db = getAdminFirestore();
        const feedbackCollection = db.collection("salon_feedback_2026");

        await feedbackCollection.add({
            '01_prenom': data.firstname.trim(),
            '02_email': data.email.trim(),
            '03_concept': data.concept,
            '04_facilite_utilisation': data.easeOfUse,
            '05_frequence_utilisation': data.usageFrequency,
            '06_choix_histoire': data.reason?.trim() || "",
            '07_amelioration': data.improvement?.trim() || "",
            '08_premiere_reaction': data.firstReaction?.trim() || "",
            source: data.source || "feedback_page",
            createdAt: FieldValue.serverTimestamp(),
        });

        return { success: true };
    } catch (error: any) {
        console.error("[Feedback Server Action] Erreur de soumission :", error);
        return { success: false, error: error.message || "Erreur serveur." };
    }
}

/**
 * Enregistre un lead marketing (ex: email pour Magic Generation ou mode maintenance) dans Firestore.
 */
export async function registerLeadAction(data: LeadData) {
    try {
        if (!data.email) {
            throw new Error("Email obligatoire.");
        }

        const db = getAdminFirestore();
        const leadsCollection = db.collection("leads_salon");

        await leadsCollection.add({
            email: data.email.trim(),
            firstName: data.firstName?.trim() || "Inconnu",
            source: data.source,
            createdAt: FieldValue.serverTimestamp(),
        });

        return { success: true };
    } catch (error: any) {
        console.error("[Lead Server Action] Erreur de création de lead :", error);
        return { success: false, error: error.message || "Erreur serveur." };
    }
}
