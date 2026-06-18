import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import "dotenv/config";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function recreate() {
  try {
    await addDoc(collection(db, 'registrations'), {
      email: 'recreate@my-naaya.com',
      firstName: 'Fix',
      createdAt: serverTimestamp(),
      source: 'recreation_agent'
    });
    console.log("Collection 'registrations' recréée avec succès !");
  } catch (e) {
    console.error("Erreur lors de la récréation :", e);
  }
}

recreate();
