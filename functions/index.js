const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineString } = require("firebase-functions/params");
const admin = require("firebase-admin");
const functions = require("firebase-functions");

admin.initializeApp();

// Configuration Brevo via variables d'environnement
const brevoApiKey = defineString("BREVO_API_KEY");
const brevoListId = defineString("BREVO_LIST_ID", { default: "7" });

/**
 * Cloud Function déclenchée lorsqu'un nouveau document est créé dans la collection "registrations"
 * Synchronise automatiquement le contact avec Brevo
 */
exports.syncToBrevo = onDocumentCreated("registrations/{docId}", async (event) => {
    const snap = event.data;
    if (!snap) {
        console.log("Pas de données dans l'événement");
        return null;
    }

    const data = snap.data();
    const email = data.email;
    const firstName = data.firstName || "";

    console.log(`Synchronisation Brevo pour: ${email}`);

    try {
        // Utilisation de fetch natif (Node 18+)
        const response = await fetch("https://api.brevo.com/v3/contacts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "api-key": brevoApiKey.value(),
                "Accept": "application/json"
            },
            body: JSON.stringify({
                email: email,
                attributes: {
                    EMAIL: email,
                    PRENOM: firstName
                },
                listIds: [parseInt(brevoListId.value())],
                updateEnabled: true
            })
        });

        if (response.ok) {
            console.log(`Contact ${email} synchronisé avec Brevo`);
            // Mettre à jour le document pour indiquer la synchronisation
            await snap.ref.update({
                brevoSynced: true,
                brevoSyncedAt: admin.firestore.FieldValue.serverTimestamp()
            });
        } else {
            const errorData = await response.json();
            console.error("Erreur Brevo:", errorData);
            await snap.ref.update({
                brevoSynced: false,
                brevoError: JSON.stringify(errorData)
            });
        }
    } catch (error) {
        console.error("Erreur lors de la synchronisation Brevo:", error);
        await snap.ref.update({
            brevoSynced: false,
            brevoError: error.message
        });
    }

    return null;
});

/**
 * Trigger Auth: Déclenché à la création d'un compte utilisateur (Firebase Auth)
 * Ajoute l'utilisateur à la liste CLIENTS (ID: 9) sur Brevo
 */
exports.onUserCreated = functions.auth.user().onCreate(async (user) => {
    const email = user.email;
    const displayName = user.displayName || "";
    // On peut tenter de parser le prénom si displayName est "Prenom Nom"
    const firstName = displayName.split(' ')[0] || "";
    const lastName = displayName.split(' ').slice(1).join(' ') || "";

    console.log(`Nouvel utilisateur Auth détecté: ${email}. Sync vers Brevo Liste #9...`);

    try {
        const response = await fetch("https://api.brevo.com/v3/contacts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "api-key": brevoApiKey.value(),
                "Accept": "application/json"
            },
            body: JSON.stringify({
                email: email,
                attributes: {
                    EMAIL: email,
                    PRENOM: firstName,
                    NOM: lastName
                },
                listIds: [9], // ID 9 = Liste Clients Compte
                updateEnabled: true
            })
        });

        if (response.ok) {
            console.log(`Utilisateur ${email} ajouté à la liste Brevo #9`);
        } else {
            const errorData = await response.json();
            console.error("Erreur Brevo Auth Sync:", errorData);
        }
    } catch (error) {
        console.error("Erreur critique sync Brevo Auth:", error);
    }

    return null;
});
