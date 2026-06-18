require("dotenv").config({ path: ".env.local" });
const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

try {
  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
  console.log("App initialized");
  const db = getFirestore();
  console.log("Firestore obtained");
  console.log("FieldValue:", FieldValue.serverTimestamp());
} catch(e) {
  console.error("Error:", e);
}
