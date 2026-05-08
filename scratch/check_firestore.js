const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Fonction pour parser .env.local manuellement
function parseEnv(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const env = {};
  content.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      env[match[1]] = match[2].trim().replace(/^"(.*)"$/, '$1').replace(/\\n/g, '\n');
    }
  });
  return env;
}

try {
  const env = parseEnv(path.join(process.cwd(), '.env.local'));
  
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: env.FIREBASE_ADMIN_PRIVATE_KEY,
      })
    });
  }

  const db = admin.firestore();
  db.collection('products').get().then(snap => {
    if (snap.empty) {
      console.log('❌ Collection products VIDE');
    } else {
      snap.docs.forEach(d => {
        const data = d.data();
        console.log(`✅ Document trouvé - slug: ${data.slug} | ID: ${d.id}`);
        // Log extra details to see if data is actually there
        console.log(`   Détails: Name: ${data.name}, Price: ${data.price}, Stock: ${data.stock_quantity}`);
      });
    }
    process.exit(0);
  }).catch(e => {
    console.error('Erreur Firestore:', e);
    process.exit(1);
  });
} catch (error) {
  console.error('Erreur script:', error);
  process.exit(1);
}
