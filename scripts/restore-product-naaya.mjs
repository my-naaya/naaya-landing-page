import admin from 'firebase-admin';
import readline from 'readline';

// Initialisation de Firebase Admin
// Exécuter avec : node --env-file=.env.local scripts/restore-product-naaya.mjs
if (!admin.apps.length) {
    const pKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
    const cEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    
    if (pKey && cEmail) {
        // Nettoyage ultra-robuste de la clé
        const cleanKey = pKey
            .replace(/\\n/g, '\n')     // Remplacer les \n littéraux par des sauts de ligne
            .replace(/[\\"']/g, '')    // Supprimer tous les anti-slashes et guillemets résiduels
            .trim();                   // Enlever les espaces inutiles
            
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
                clientEmail: cEmail.trim().replace(/[\\"']/g, ''),
                privateKey: cleanKey,
            })
        });
    } else {
        admin.initializeApp();
    }
}

const db = admin.firestore();

// Construction du document complet
const fullData = {
    // Champs de base
    slug: "boite-histoire-naaya",
    name: "La Boîte à Histoires naaya",
    price: 69.99,
    stock_quantity: 1000,
    description: "Conteur d'histoires interactif, sans écran et sans ondes pour les enfants de 3 à 10 ans. Fabriqué en France.",
    category: "Éducatif / Sans écran",
    main_image: "https://my-naaya.com/assets/header-child.webp",
    gallery: [],
    pedagogical_features: {
        mental_imagery: true,
        cognitive_focus: true,
        language_acquisition: true,
        emotional_intelligence: true,
        digital_detox: true
    },
    characteristics: {
        autonomie: "8h",
        capacite: "10 histoires",
        age: "3-10 ans"
    },

    // Champs enrichis
    type: "storybox",
    audio_samples: [
        {
            title: "Le voyage de petit Renard au Japon",
            duration: "05:30",
            genre: "Éveil & Nature"
        },
        {
            title: "L'arbre aux mille couleurs du Sénégal",
            duration: "08:15",
            genre: "Conte Multiculturel"
        },
        {
            title: "Mélodie sous les étoiles boréales",
            duration: "12:00",
            genre: "Berceuse & Sommeil"
        }
    ],
    benefits: [
        {
            title: "Ouverture au monde",
            text: "Des contes et des musiques issus de diverses cultures pour nourrir l'imaginaire et la curiosité des enfants.",
            icon: "public"
        },
        {
            title: "Développement cognitif",
            text: "L'écoute active sans écran favorise la concentration, la créativité et le développement du langage.",
            icon: "psychology"
        },
        {
            title: "Rituels apaisants",
            text: "Des histoires douces idéales pour instaurer des moments calmes et accompagner le coucher en toute sérénité.",
            icon: "nightlight"
        }
    ],
    seo: {
        title: "La Boîte à Histoires naaya | Éducative, Sans Écran et Éco-conçue",
        description: "Découvrez naaya, la conteuse audio qui éveille l'imagination des enfants de 3 à 10 ans. 100% sans ondes, multiculturelle et fabriquée en France.",
        image: "https://my-naaya.com/assets/header-child.webp",
        index: true
    },

    // Timestamps
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    updated_at: admin.firestore.FieldValue.serverTimestamp()
};

console.log('--- DONNÉES À RESTAURER ---');
console.dir(fullData, { depth: null, colors: true });
console.log('---------------------------\n');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Voulez-vous écraser le document "boite-histoire-naaya" avec ces données ? Tapez "OUI" pour confirmer : ', async (answer) => {
    if (answer === 'OUI') {
        try {
            console.log('\nRestauration en cours...');
            await db.collection('products').doc('boite-histoire-naaya').set(fullData, { merge: false });
            console.log('✅ Document restauré avec succès !');
        } catch (error) {
            console.error('❌ Erreur lors de la restauration :', error);
        }
    } else {
        console.log('Annulation de l\'opération.');
    }
    rl.close();
    process.exit(0);
});
