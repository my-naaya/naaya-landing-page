const admin = require("firebase-admin");
const path = require("path");

// Remplacez par le chemin de votre clé de service json locale si vous voulez exécuter
// Le Firebase CLI pour emulators n'en a pas besoin s'il est utilisé en contexte shell
// Mais vu qu'on va appeler ça en simple node:
const serviceAccount = require("../cle-service-firebase.json");

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// ── Fonction de validation de format : casse stricte ──
function formatSentenceCase(text) {
    if (!text) return "";
    const lower = text.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
}

// Jeu de données pour amorcer votre collection d'audios
const seedData = [
    {
        titre: formatSentenceCase("Le mystère de la forêt enchantée"),
        prix: 4.90,
        description: formatSentenceCase("Plongez au cœur d'une forêt magique où les arbres chuchotent des secrets.\n\nUne aventure inoubliable pour les petits explorateurs."),
        duree: "15 minutes",
        age: "3 à 6 ans",
        image_url: "https://images.unsplash.com/photo-1542385151-efd9000785a0?q=80&w=800&auto=format&fit=crop",
        extrait_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        est_premium: false,
        author: "Sophie Rousseau",
        narrator: "Marc Dupont",
        tags: ["Magie", "Nature", "Aventure"],
        univers: "Féerie",
        date_creation: admin.firestore.FieldValue.serverTimestamp()
    },
    {
        titre: formatSentenceCase("VOYAGE AU CENTRE DE LA TERRE"),
        prix: 7.50,
        description: formatSentenceCase("un grand CLASSIQUE revisité pour L'IMAGINAIRE des plus jeunes."),
        duree: "20 minutes",
        age: "7 à 10 ans",
        image_url: "https://images.unsplash.com/photo-1528642474498-1af0c17fd8c3?q=80&w=800&auto=format&fit=crop",
        extrait_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        est_premium: true,
        tags: ["Aventure", "Découverte"],
        univers: "Science-Fiction",
        date_creation: admin.firestore.FieldValue.serverTimestamp()
    },
    {
        titre: formatSentenceCase("les aventuriers de l'espace"),
        prix: 5.90,
        description: formatSentenceCase("En route vers les étoiles avec le capitaine Orion."),
        duree: "18 minutes",
        age: "5 à 8 ans",
        image_url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop",
        extrait_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        est_premium: false,
        tags: ["Espace", "Planètes"],
        univers: "Science-Fiction",
        date_creation: admin.firestore.FieldValue.serverTimestamp()
    },
    {
        titre: formatSentenceCase("L'Ours Tendre et La Licorne Magique"),
        prix: 0.00,
        description: formatSentenceCase("Une histoire douce pour s'endormir paisiblement."),
        duree: "12 minutes",
        age: "2 à 5 ans",
        image_url: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?q=80&w=800&auto=format&fit=crop",
        extrait_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        est_premium: false,
        univers: "Féerie",
        date_creation: admin.firestore.FieldValue.serverTimestamp()
    }
];

async function seedAudios() {
    console.log("Démarrage du peuplement de la collection 'audios'...");
    let count = 0;

    for (const item of seedData) {
        // Création d'une clé lisible à partir du titre pour avoir de belles URLs (ex: mystere-foret)
        const slug = item.titre.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

        // Ajout explicite de l'ID à l'intérieur du document
        item.id = slug;

        await db.collection("audios").doc(slug).set(item);
        count++;
        console.log(`✅ Histoire ajoutée : ${slug}`);
    }

    console.log(`\n🎉 Succès : ${count} histoires audio ont été injectées en base de données avec le strict schéma français !`);
    process.exit(0);
}

seedAudios().catch(console.error);
