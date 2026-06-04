import { getFirebaseAdminApp } from "../src/lib/firebase-admin";
import { getAuth } from "firebase-admin/auth";
import * as dotenv from "dotenv";
import * as path from "path";

// Charger les variables d'environnement locales
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function setAdminClaim() {
    const email = process.argv[2];

    if (!email) {
        console.error("Veuillez spécifier l'adresse e-mail de l'utilisateur.");
        console.error("Exemple: npx ts-node scripts/set-admin-claim.ts user@example.com");
        process.exit(1);
    }

    try {
        console.log(`Initialisation du SDK Admin pour attribuer le rôle admin à: ${email}...`);
        
        // Initialiser l'application avec les credentials du .env.local
        getFirebaseAdminApp();
        
        const auth = getAuth();
        
        // 1. Récupérer l'utilisateur par e-mail
        const user = await auth.getUserByEmail(email);
        console.log(`Utilisateur trouvé: ${user.displayName || "Sans nom"} (UID: ${user.uid})`);

        // 2. Définir le custom claim admin: true
        await auth.setCustomUserClaims(user.uid, { admin: true });
        
        // 3. Vérification des claims
        const updatedUser = await auth.getUser(user.uid);
        console.log("Claims actuels:", updatedUser.customClaims);

        if (updatedUser.customClaims && updatedUser.customClaims.admin === true) {
            console.log("\x1b[32m%s\x1b[0m", `✅ Rôle admin attribué avec succès à ${email} !`);
            console.log("Note: Si l'utilisateur est déjà connecté, il devra se reconnecter ou rafraîchir son jeton de session.");
        } else {
            console.error("❌ Échec de la validation des claims après mise à jour.");
        }
    } catch (error: any) {
        console.error("❌ Une erreur est survenue lors de l'attribution du rôle admin:", error.message || error);
        process.exit(1);
    }
}

setAdminClaim();
