"use server";

import { getAdminFirestore, getFirebaseAdminApp } from "@/lib/firebase-admin";
import { getAuth } from "firebase-admin/auth";
import { FieldValue } from "firebase-admin/firestore";

/**
 * Valide le jeton d'authentification Firebase (ID Token) envoyé par le client.
 * Retourne le token décodé contenant l'UID de l'utilisateur.
 */
async function verifyUserToken(idToken: string) {
    if (!idToken) {
        throw new Error("Jeton d'authentification manquant.");
    }
    try {
        getFirebaseAdminApp();
        const decodedToken = await getAuth().verifyIdToken(idToken);
        return decodedToken;
    } catch (error) {
        console.error("[Auth Admin] Erreur lors de la validation du jeton :", error);
        throw new Error("Session invalide ou expirée. Veuillez vous reconnecter.");
    }
}

/**
 * Met à jour le profil de l'utilisateur (nom, prénom, préférences).
 */
export async function updateProfileAction(
    idToken: string,
    data: { firstName: string; lastName: string; newsletter: boolean; notifications: boolean }
) {
    try {
        const decodedToken = await verifyUserToken(idToken);
        const uid = decodedToken.uid;
        const db = getAdminFirestore();

        const profileRef = db.collection("parents").doc(uid);
        await profileRef.set({
            firstName: data.firstName.trim(),
            lastName: data.lastName.trim(),
            email: decodedToken.email || "",
            newsletter: data.newsletter,
            notifications: data.notifications,
            updatedAt: FieldValue.serverTimestamp(),
        }, { merge: true });

        return { success: true, message: "Profil mis à jour avec succès." };
    } catch (error: any) {
        console.error("[Profile Server Action] Erreur de mise à jour :", error);
        return { success: false, error: error.message || "Erreur serveur." };
    }
}

/**
 * Met à jour des préférences spécifiques (newsletter / notifications) de manière isolée.
 */
export async function updatePreferencesAction(
    idToken: string,
    preferences: { newsletter?: boolean; notifications?: boolean }
) {
    try {
        const decodedToken = await verifyUserToken(idToken);
        const uid = decodedToken.uid;
        const db = getAdminFirestore();

        const profileRef = db.collection("parents").doc(uid);
        const updateData: Record<string, any> = {
            updatedAt: FieldValue.serverTimestamp(),
        };

        if (preferences.newsletter !== undefined) {
            updateData.newsletter = preferences.newsletter;
        }
        if (preferences.notifications !== undefined) {
            updateData.notifications = preferences.notifications;
        }

        await profileRef.set(updateData, { merge: true });

        return { success: true };
    } catch (error: any) {
        console.error("[Profile Server Action] Erreur de mise à jour des préférences :", error);
        return { success: false, error: error.message || "Erreur serveur." };
    }
}

/**
 * Met à jour l'email de l'utilisateur dans Firestore.
 * Note : La mise à jour dans Firebase Auth se fait d'abord côté client (qui demande parfois une réauthentification).
 */
export async function updateEmailAction(idToken: string, email: string) {
    try {
        const decodedToken = await verifyUserToken(idToken);
        const uid = decodedToken.uid;
        const db = getAdminFirestore();

        // Validation simple du format de l'email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error("Format d'email invalide.");
        }

        // Sécurité : l'email stocké doit correspondre à l'email vérifié issu du token Firebase Auth
        const verifiedAuthEmail = decodedToken.email;
        if (!verifiedAuthEmail) {
            throw new Error("Aucun email associé à ce compte Firebase Auth.");
        }
        if (email.trim().toLowerCase() !== verifiedAuthEmail.toLowerCase()) {
            throw new Error("L'email doit d'abord être modifié et validé via Firebase Auth.");
        }

        const profileRef = db.collection("parents").doc(uid);
        await profileRef.set({
            email: verifiedAuthEmail.trim().toLowerCase(),
            updatedAt: FieldValue.serverTimestamp(),
        }, { merge: true });

        return { success: true, message: "Email mis à jour avec succès en base." };
    } catch (error: any) {
        console.error("[Profile Server Action] Erreur de mise à jour de l'email :", error);
        return { success: false, error: error.message || "Erreur serveur." };
    }
}

/**
 * Crée le document de profil dans Firestore s'il n'existe pas encore (appelé lors de la connexion/inscription).
 */
export async function createUserProfileIfNotExistsAction(
    idToken: string,
    email: string,
    provider: "email" | "google",
    additionalData?: { firstName?: string; lastName?: string }
) {
    try {
        const decodedToken = await verifyUserToken(idToken);
        const uid = decodedToken.uid;
        const db = getAdminFirestore();

        const profileRef = db.collection("parents").doc(uid);
        const docSnap = await profileRef.get();

        if (!docSnap.exists) {
            let firstName = additionalData?.firstName || "";
            let lastName = additionalData?.lastName || "";

            if (provider === "google" && decodedToken.name) {
                const nameParts = decodedToken.name.split(" ");
                if (!firstName) firstName = nameParts[0] || "";
                if (!lastName && nameParts.length > 1) {
                    lastName = nameParts.slice(1).join(" ");
                }
            }

            await profileRef.set({
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim() || decodedToken.email || "",
                stripeCustomerId: "",
                newsletter: false,
                notifications: false,
                authProvider: provider,
                createdAt: FieldValue.serverTimestamp(),
                updatedAt: FieldValue.serverTimestamp(),
            });
            return { success: true, created: true };
        }

        return { success: true, created: false };
    } catch (error: any) {
        console.error("[Profile Server Action] Erreur d'initialisation du profil :", error);
        return { success: false, error: error.message || "Erreur serveur." };
    }
}
