import { initializeApp, getApps, cert, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Initialise le SDK Firebase Admin.
 *
 * Stratégie d'authentification :
 * - Production (Cloud Run / Firebase App Hosting) : Application Default Credentials (ADC).
 *   Le Cloud Run dispose automatiquement d'une identité Google — aucune clé privée nécessaire.
 *   La variable d'environnement K_SERVICE est injectée automatiquement par Cloud Run.
 * - Local (.env.local) : Credentials explicites via cert() avec compte de service.
 */
export function getFirebaseAdminApp() {
    // Évite une double initialisation (pattern singleton Next.js)
    if (getApps().length > 0) {
        return getApps()[0];
    }

    // K_SERVICE est injecté automatiquement par Cloud Run et Firebase App Hosting
    const isCloudRun = !!process.env.K_SERVICE;

    if (isCloudRun) {
        // Production : ADC — aucune clé privée requise dans l'environnement
        console.info("[firebase-admin] Cloud Run détecté (K_SERVICE=%s) → Application Default Credentials activés.", process.env.K_SERVICE);
        return initializeApp({ credential: applicationDefault() });
    }

    // Local : credentials explicites depuis .env.local
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    // Le Secret Manager encode les retours à la ligne en \n littéral — on les restaure
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

    if (!projectId || !clientEmail || !privateKey) {
        // En local, ces variables sont obligatoires — on fail explicitement plutôt que silencieusement
        throw new Error(
            "[firebase-admin] Variables manquantes en local. Vérifiez .env.local : " +
            [!projectId && "NEXT_PUBLIC_FIREBASE_PROJECT_ID", !clientEmail && "FIREBASE_ADMIN_CLIENT_EMAIL", !privateKey && "FIREBASE_ADMIN_PRIVATE_KEY"]
                .filter(Boolean)
                .join(", ")
        );
    }

    console.info("[firebase-admin] Mode local → credentials explicites (clientEmail=%s).", clientEmail);
    return initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
    });
}

export function getAdminFirestore() {
    try {
        getFirebaseAdminApp();
        return getFirestore();
    } catch (err: unknown) {
        // Propager l'erreur avec un contexte clair pour faciliter le debug dans les logs App Hosting
        console.error("[firebase-admin] Échec critique d'initialisation du SDK Admin :", err);
        throw err;
    }
}

/**
 * Valide le jeton d'authentification Firebase Admin envoyé dans les en-têtes
 * et vérifie que l'utilisateur possède le rôle d'administrateur (custom claim admin == true).
 */
export async function verifyAdminRequest(req: Request) {
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new Error("Jeton de connexion manquant ou format incorrect.");
    }
    
    const idToken = authHeader.substring(7); // Récupère le token après "Bearer "
    
    try {
        getFirebaseAdminApp();
        const authAdmin = require("firebase-admin/auth").getAuth();
        const decodedToken = await authAdmin.verifyIdToken(idToken);
        
        if (decodedToken.admin !== true) {
            throw new Error("Accès refusé : privilèges administrateur requis.");
        }
        
        return decodedToken;
    } catch (error: unknown) {
        console.error("[firebase-admin] Erreur d'authentification admin :", error);
        const message = error instanceof Error ? error.message : "Authentification échouée.";
        throw new Error(message);
    }
}

/**
 * Vérifie si une requête provient d'un utilisateur connecté (authentifié Firebase).
 * Retourne le jeton décodé si valide, ou null si anonyme, non connecté ou expiré.
 */
export async function getAuthenticatedUser(req: Request) {
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return null;
    }
    
    const idToken = authHeader.substring(7).trim();
    if (!idToken) return null;

    try {
        getFirebaseAdminApp();
        const authAdmin = require("firebase-admin/auth").getAuth();
        const decodedToken = await authAdmin.verifyIdToken(idToken);
        return decodedToken;
    } catch {
        return null;
    }
}

