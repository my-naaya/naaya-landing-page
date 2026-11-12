import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Configuration Firebase — le tracking est géré exclusivement par GTM (via dataLayer)
// Voir src/utils/analytics.ts pour l'envoi des événements
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialise Firebase une seule fois et uniquement si l'API key est présente (évite les crashs au build)
let app: any;
let auth: any;
let db: any;
let storage: any;
const googleProvider = new GoogleAuthProvider();

if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    
    // Firestore : base de données e-commerce (products, orders, parents)
    db = getFirestore(app);
    storage = getStorage(app);
} else {
    console.warn("Firebase non initialisé : NEXT_PUBLIC_FIREBASE_API_KEY manquant (comportement normal lors du build App Hosting sans secrets).");
}

export { app, auth, db, storage, googleProvider };

