const admin = require('firebase-admin');
admin.initializeApp({
  projectId: 'naaya-landing-page-v37b8'
});

async function test() {
  const db = admin.firestore();
  const userId = 'test-debug-antigravity-' + Date.now();
  console.log('Création de l\'utilisateur de test:', userId);
  
  await db.collection('users').doc(userId).set({
    email: 'test-antigravity@example.com',
    firstName: 'Test',
    lastName: 'Antigravity',
    newsletter: true,
    activeSubscriptions: [],
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });
  
  console.log('Utilisateur créé. Attends 5 secondes pour la propagation...');
  await new Promise(resolve => setTimeout(resolve, 5000));
  console.log('Vérifie les logs Cloud Functions maintenant.');
}

test().catch(console.error);
