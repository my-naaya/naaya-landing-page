import type { NextConfig } from "next";

// --- VALIDATION DES VARIABLES D'ENVIRONNEMENT AU BUILD ---
const checkEnvVariables = () => {
  // Variables critiques : Le site (Firebase) ne peut pas fonctionner du tout sans elles.
  const criticalVars = [
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
    "NEXT_PUBLIC_FIREBASE_APP_ID",
  ];

  // Variables non-essentielles : Fonctionnalités spécifiques (API, backoffice, paiements).
  // Le site peut s'afficher, mais avec des fonctionnalités dégradées.
  const nonEssentialVars = [
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_RECAPTCHA_SITE_KEY",
    "NEXT_PUBLIC_FUNCTIONS_BASE_URL",
    "GEMINI_API_KEY",
    "ELEVENLABS_API_KEY",
    "ELEVENLABS_VOICE_ID",
    "BREVO_API_KEY",
    "FIREBASE_ADMIN_CLIENT_EMAIL",
    "FIREBASE_ADMIN_PRIVATE_KEY",
    "ADMIN_PASSWORD",
  ];

  // Sécurité : S'assurer qu'aucune clé privée n'est exposée au client par erreur
  const exposedPrivateKeys = Object.keys(process.env).filter(
    (key) => key.startsWith("NEXT_PUBLIC_") && (key.includes("SECRET") || key.includes("PRIVATE") || key === "NEXT_PUBLIC_BREVO_API_KEY" || key === "NEXT_PUBLIC_GEMINI_API_KEY")
  );

  if (exposedPrivateKeys.length > 0) {
    console.error("\n❌ ERREUR DE SÉCURITÉ CRITIQUE :");
    console.error("Des clés privées sont exposées au client via le préfixe NEXT_PUBLIC_.");
    console.error("Cela bloque le build pour protéger vos données :\n");
    exposedPrivateKeys.forEach((v) => console.error(`   👉 Variable à supprimer/renommer : ${v}`));
    console.error("\nACTION REQUISE :");
    console.error("1. Allez dans la console Firebase > App Hosting > Votre Backend > Paramètres.");
    console.error("2. Supprimez ces variables de la section 'Variables d'environnement' (Dashboard).");
    console.error("3. Assurez-vous qu'elles ne sont utilisées que côté serveur (sans NEXT_PUBLIC_).\n");
    process.exit(1);
  }

  // 1. Vérification des variables critiques
  const missingCriticals = criticalVars.filter((v) => !process.env[v]);
  if (missingCriticals.length > 0) {
    console.error("❌ ERREUR FATALE : Variables d'environnement critiques manquantes :");
    missingCriticals.forEach((v) => console.error(`   - ${v}`));
    console.error("Le build ne peut pas continuer sans ces variables (nécessaires pour l'accès à Firebase).");
    process.exit(1); // On arrête le build
  }

  // 2. Vérification des variables non-essentielles
  const missingNonEssentials = nonEssentialVars.filter((v) => !process.env[v]);
  if (missingNonEssentials.length > 0) {
    console.warn("⚠️  ATTENTION : Variables d'environnement non-essentielles manquantes :");
    missingNonEssentials.forEach((v) => console.warn(`   - ${v}`));
    console.warn("Le build continue, mais certaines fonctionnalités (Stripe, Emails, IA) seront désactivées ou dégradées.");
  } else {
    console.log("✅ Toutes les variables d'environnement sont présentes.");
  }
};

// Exécuter la vérification uniquement pendant le build ou au lancement du dev server
if (process.env.NODE_ENV !== "test") {
  checkEnvVariables();
}

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    unoptimized: false,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  typescript: {
    // Sécurité : Réactivation de la vérification stricte du typage lors du build
    ignoreBuildErrors: false,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(self), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/client",
        destination: "/dashboard/",
        permanent: true,
      },
      {
        source: "/client/:path*",
        destination: "/dashboard/:path*/",
        permanent: true,
      },
      {
        source: "/audios/:slug/",
        destination: "/audio/:slug/",
        permanent: true,
      },
      {
        source: "/audios",
        destination: "/boutique/",
        permanent: true,
      },
      {
        source: "/remerciement/",
        destination: "/success/",
        permanent: true,
      },
    ];
  },
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
