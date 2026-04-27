import admin from 'firebase-admin';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Charge les variables d'environnement locales
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

// Initialise l'Admin SDK avec le projet naaya et les clés privées
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    // Replace \n with real newlines for the private key
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  })
});

const db = admin.firestore();

async function seedProduct() {
  const productRef = db.collection('products').doc('boite-histoire-naaya');

  const newFields = {
    type: 'storybox',
    seo: {
      title: "Boîte à histoires naaya - Boutique",
      description: "Conteuse audio sans écran et éco-conçue pour enfants de 3 à 10 ans. Fabriquée en France.",
      image: "https://my-naaya.com/assets/header-child.webp",
      index: true
    },
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", // Fausse vidéo pour tester
    gallery: [
      "https://my-naaya.com/assets/header-child.webp",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA5jgZZ3MYwvY2ow86DruMOTotfA4jyDREQsam22oXomsq19sDUD9lrVDdPQa9PAwM0XAsCZovpm3X-RW3DdpcT4paYeUhCGlqT8C3FRu7dHpOS-kYtFl3VcndKSFCXpkvHLJrh2vFfm7iWq9ELFr_d_-G5lIqXfAvIX9zfBYZH1iUEwwcKuIoNNIF1spgAjArAxj6O685J_kJF_LplZXM8jhvG6pG3WbGs8tFx5slfoMfS-xvalu7qVLY8AulF09-ev9uQxUgRZoyo"
    ],
    audio_samples: [
      {
        title: "La forêt enchantée",
        category: "Conte",
        duration: "3:12",
        url: "#"
      },
      {
        title: "Le voyage interstellaire",
        category: "Aventure",
        duration: "4:05",
        url: "#"
      },
      {
        title: "Les secrets de l'océan",
        category: "Découverte",
        duration: "5:00",
        url: "#"
      }
    ],
    benefits: [
      {
        icon: "wifi_off",
        title: "Zéro écran, zéro onde",
        text: "Pour un sommeil préservé et une santé protégée."
      },
      {
        icon: "psychology",
        title: "Développement de l'écoute",
        text: "Stimule la concentration et la mémoire auditive."
      },
      {
        icon: "eco",
        title: "Engagement responsable",
        text: "Fabrication française et matériaux durables."
      }
    ],
    tutorial_steps: [
      {
        step: 1,
        icon: "touch_app",
        title: "Choisissez",
        text: "Sélectionnez les histoires qui plairont à votre enfant."
      },
      {
        step: 2,
        icon: "library_add",
        title: "Combinez",
        text: "Composez une bibliothèque audio sur mesure."
      },
      {
        step: 3,
        icon: "headphones",
        title: "Écoutez",
        text: "Laissez la magie opérer, sans écran et sans onde."
      }
    ],
    promises: [
      {
        icon: "psychology",
        title: "Éducation positive",
        text: "Nous accompagnons l'éveil de l'enfant avec douceur, en stimulant son autonomie et sa confiance, loin des écrans."
      },
      {
        icon: "recycling",
        title: "Écologie",
        text: "Un engagement sans compromis : matériaux bio-sourcés, zéro plastique vierge, et une conception 100% saine sans ondes."
      },
      {
        icon: "handshake",
        title: "Héritage durable",
        text: "Fabriqué en France avec amour, naaya est un objet précieux conçu pour durer, se réparer et se transmettre."
      }
    ],
    engagements: {
      text: "naaya est la seule boîte à histoires qui allie exigence littéraire et éco-conception française.",
      labels: [
        { icon: "eco", label: "Matériaux bio-sourcés" },
        { icon: "flag", label: "Conçu en France" },
        { icon: "auto_stories", label: "Contenu original" }
      ]
    },
    subscription_info: {
      title: "Abonnement découverte",
      description: "Recevez de nouvelles histoires chaque mois directement sur votre compte naaya. Renouvelez l'imaginaire à l'infini.",
      price: "à partir de 10,99€ / mois"
    },
    end_image: {
      url: "https://lh3.googleusercontent.com/aida-public/AB6AXuA5jgZZ3MYwvY2ow86DruMOTotfA4jyDREQsam22oXomsq19sDUD9lrVDdPQa9PAwM0XAsCZovpm3X-RW3DdpcT4paYeUhCGlqT8C3FRu7dHpOS-kYtFl3VcndKSFCXpkvHLJrh2vFfm7iWq9ELFr_d_-G5lIqXfAvIX9zfBYZH1iUEwwcKuIoNNIF1spgAjArAxj6O685J_kJF_LplZXM8jhvG6pG3WbGs8tFx5slfoMfS-xvalu7qVLY8AulF09-ev9uQxUgRZoyo",
      title: "Cultivez leur imagination"
    },

    // ── Gestion du catalogue ──────────────────────
    // 'published' = visible dans le catalogue et achetable
    status: 'published',
    // true = mis en avant sur la homepage et dans les recommandations
    is_featured: true,

    // ── Tarification ─────────────────────────────
    // null = aucune promotion active (ne pas mettre 0)
    compare_at_price: null,
    // Devise ISO 4217 — "EUR" pour les euros
    currency: 'EUR',

    // ── Logistique & expédition ──────────────────
    // SKU : référence interne unique pour la gestion des stocks
    sku: 'NAAYA-BOX-001',
    // GTIN / EAN-13 : code barre à EXACTEMENT 13 chiffres pour Google Shopping et Amazon
    // IMPORTANT : à remplacer avec le vrai EAN-13 du produit avant la mise en production
    gtin: '',
    // Poids en grammes
    weight: 850,
    // Dimensions du colis en centimètres
    dimensions: {
      length: 30,
      width: 25,
      height: 12,
      unit: 'cm',
    },

    // ── Avis clients (dénormalisé pour performance NoSQL) ──
    // Mis à jour automatiquement par la Cloud Function onReviewCreated
    reviews_summary: {
      average_rating: 0,  // Recalculé à chaque nouvel avis
      total_count: 0,     // Incrémenté à chaque nouvel avis
    },

    // ── Variantes produit ────────────────────────
    // Tableau vide = pas de variantes pour l'instant
    variants: [],
  };

  try {
    await productRef.set(newFields, { merge: true });
    console.log("Document 'boite-histoire-naaya' mis à jour avec succès avec les nouveaux champs.");
  } catch (error) {
    console.error("Erreur lors de la mise à jour du document :", error);
  }
}

seedProduct();
