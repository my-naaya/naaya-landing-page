require("dotenv").config({ path: ".env.local" });
const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

try {
  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
  const db = getFirestore();
  
  async function test() {
    console.log("Listing some documents to see active collections:");
    
    const collections = ["users", "parents", "customers", "orders", "guest_orders", "subscriptions"];
    for (const colName of collections) {
      const snap = await db.collection(colName).limit(3).get();
      console.log(`- Collection "${colName}": ${snap.size} documents found.`);
      snap.forEach(doc => {
        console.log(`  [Doc ID: ${doc.id}]`, JSON.stringify(doc.data()).slice(0, 100));
      });
    }
  }
  
  test().catch(console.error);
} catch(e) {
  console.error("Error:", e);
}
