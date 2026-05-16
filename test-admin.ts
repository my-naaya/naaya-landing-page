import { getFirebaseAdminApp } from "./src/lib/firebase-admin";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

console.log("PROJECT_ID:", process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
console.log("EMAIL:", process.env.FIREBASE_ADMIN_CLIENT_EMAIL);
console.log("KEY length:", process.env.FIREBASE_ADMIN_PRIVATE_KEY?.length);

try {
  getFirebaseAdminApp();
  console.log("SUCCESS!");
} catch (e) {
  console.error("ERROR:", e);
}
