import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuration Firebase (remplacer par les vôtres depuis la console Firebase)
// Pour l'instant, c'est une config placeholder qui devra être remplie
const firebaseConfig = {
  apiKey: "API_KEY_A_REMPLACER",
  authDomain: "naaya-landing-page.firebaseapp.com",
  projectId: "naaya-landing-page",
  storageBucket: "naaya-landing-page.appspot.com",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID"
};

// Initialisation de l'app si elle n'existe pas déjà
const app = initializeApp(firebaseConfig);

// Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Configurer la persistance (rester connecté même après refresh)
setPersistence(auth, browserLocalPersistence).catch((error) => {
  console.error("Erreur persistance auth:", error);
});
