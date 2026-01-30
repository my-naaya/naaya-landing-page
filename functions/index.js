const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineString } = require("firebase-functions/params");
const admin = require("firebase-admin");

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
