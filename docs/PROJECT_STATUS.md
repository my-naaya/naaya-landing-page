# État du Projet "naaya Landing Page v2"

Ce document récapitule l'état actuel du développement au 7 Octobre 2026.

## 1. ✅ Ce qui est Fonctionnel (Done)

Ces fonctionnalités sont codées, testées et déployées en production sur `https://my-naaya.com`.

### 🎨 Interface & UX
- **Design System** : Charte graphique naaya implémentée avec Tailwind CSS v4 (Couleurs, Typographie Quicksand/Spline Sans).
- **Responsivité & Mobile** : Typographie fluide (`clamp`) et adaptation soignée sur smartphone/tablette/desktop.
- **Composants UI** :
  - `Hero`, `Navigation`, `Footer` : Complets et accessibles.
  - `WhyNaaya`, `HowItWorks`, `Reassurance`, `ComparisonTable`, `FaqAEO` : Sections d'information complètes.
  - `Founder` : Section "Parole du fondateur".
- **Espace Professionnels & B2B** (`/professionnels/`) : Formulaire et page de contact B2B dédiée.

### 🛒 E-commerce & Catalogue
- **Boutique** (`/boutique`) : Grille de produits fonctionnelle avec filtres par univers et tranche d'âge.
- **Détail Produit Boîte** (`/produits/[slug]`) : Pages produits dynamiques avec SEO optimisé.
- **Détail Audio** (`/audio/[slug]`) : 
  - **Mode Hybride (ISR)** : Pages pré-générées avec régénération à la volée.
  - **Optimisation LCP** : Préchargement prioritaire (`priority`) de la couverture de conte.
  - **Lecteur Intégré** : Écoute instantanée d'extraits sonores (`preview_url`).
  - **Redirection 301** : Redirection automatique des anciennes URLs vers les nouvelles.
- **Parcours d'achat Stripe** :
  - Panier interactif (`CartContext`), vérification certifiée des prix côté serveur dans Firestore.
  - Redirection Stripe Checkout sécurisée et gestion des commandes par webhook (`checkout.session.completed`).

### 🚀 Espace Famille & Synchronisation Boîte
- **Dashboard Client** (`/dashboard`) :
  - Bibliothèque d'histoires et pack découverte 3 contes offert.
  - Carte d'état matériel (batterie, Wi-Fi, stockage 30 contes max).
  - Renommage en direct du nom de la boîte avec sauvegarde Firestore (`boxSync.ts`).
  - Lecteur audio d'aperçu direct intégré.
- **Profil & Abonnement** :
  - `/dashboard/profile` : Gestion du profil et des enfants.
  - `/dashboard/abonnement` : Gestion de l'abonnement Premium.

### ⚙️ Sécurité, Base de données & Infrastructure
- **Règles Firestore durcies** (`firestore.rules`) : 373 lignes déployées en production sur le projet `naaya-landing-page-v37b8` (verrouillage anti-falsification des commandes, isolation RGPD des profils parents/enfants et collections serveur fermées).
- **Tableau de bord Administrateur** (`/naaya-admin-control`) : Protection d'accès via le secret `ADMIN_PASSWORD` approvisionné dans Google Cloud Secret Manager et vérifié en production.
- **Hébergement** : Firebase App Hosting (Support SSR/ISR).
- **Gestion des Formulaires** :
  - Protection reCAPTCHA v3 propre sans clé de secours en dur (`Newsletter.tsx`, `src/services/newsletter.ts`).
- **SEO & Analytics** : Sitemap dynamique (`sitemap.ts`), balisage Schema.org WebSite, trailing slash uniforme, GTM et Axeptio.
- **Tests** : 57/57 tests unitaires au vert (100% de réussite sous Vitest).

---

## 2. ⚠️ Ce qui nécessite attention (Incomplete / À surveiller)

### 🔌 Backend "Hybride" (Hostinger + Firebase)
- **Point de vigilance** : Le fichier `api/subscribe.php` réside sur Hostinger (manuel) tandis que le flux principal passe par Cloud Functions Firebase.

---

## 3. 📝 Ce qu'il reste à faire (To Do)

- [ ] **Tests E2E** : Ajouter des tests automatisés Playwright pour le parcours d'achat complet (Audio / Boîte -> Panier -> Stripe).

---
*Dernière mise à jour par l'Agent Antigravity le 07/10/2026.*
