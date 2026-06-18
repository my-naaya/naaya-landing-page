import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";

// Config client Firebase Naaya tirée du repo
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function formatSentenceCase(text) {
    if (!text) return '';
    const lower = text.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
}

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
        date_creation: serverTimestamp()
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
        date_creation: serverTimestamp()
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
        date_creation: serverTimestamp()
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
        date_creation: serverTimestamp()
    }
];

async function seedAudios() {
    console.log("Démarrage du peuplement de la collection 'audios'...");
    let count = 0;

    for (const item of seedData) {
        const slug = item.titre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        item.id = slug;

        try {
            await setDoc(doc(db, "audios", slug), item);
            console.log(`✅ Histoire ajoutée : ${slug}`);
            count++;
        } catch (error) {
            console.error(`❌ Erreur sur ${slug}:`, error.message);
        }
    }

    console.log(`\n🎉 Succès : ${count} histoires audio ont été traitées !`);
    process.exit(0);
}

seedAudios().catch(console.error);
