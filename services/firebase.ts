import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const exportPreregistrationsToCsv = async () => {
  const preregistrationsCol = collection(db, "preregistrations");
  const preregistrationsSnapshot = await getDocs(preregistrationsCol);
  const preregistrationsList = preregistrationsSnapshot.docs.map(doc => doc.data());

  if (preregistrationsList.length === 0) {
    return "";
  }

  // Get headers from the first object
  const headers = Object.keys(preregistrationsList[0]);
  const csvRows = [];

  // Add headers
  csvRows.push(headers.join(","));

  // Add data rows
  for (const preregistration of preregistrationsList) {
    const values = headers.map(header => {
      const escaped = ('' + preregistration[header]).replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(","));
  }

  return csvRows.join("\n");
};
