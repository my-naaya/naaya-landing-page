# État du Projet "Naaya Landing Page v2"

Ce document récapitule l'état actuel du développement au 10 Mai 2026.

## 1. ✅ Ce qui est Fonctionnel (Done)

Ces fonctionnalités sont codées, testées et déployées.

### 🎨 Interface & UX
- **Design System** : Charte graphique Naaya implémentée avec Tailwind CSS v4 (Couleurs, Typographie).
- **Responsivité** : Site adapté Mobile/Desktop.
- **Composants UI** :
  - `Hero`, `Navigation`, `Footer` : Complets.
  - `WhyNaaya`, `HowItWorks`, `Reassurance` : Sections d'information statiques complètes.
  - `Founder` : Section "Parole du fondateur".

### 🛒 E-commerce & Catalogue
- **Boutique** (`/boutique`) : Grille de produits fonctionnelle avec filtres par univers et âge.
- **Détail Produit** (`/produits/[slug]`) : Pages produits dynamiques avec SEO optimisé.
- **Détail Audio** (`/audio/[slug]`) : 
  - **Migration Réussie** : Passage de `/audios/` (obsolète) à `/audio/` (SEO-friendly).
  - **Mode Hybride (ISR)** : Génération automatique des nouvelles histoires Firestore à la volée.
  - **Lecteur Intégré** : Écoute d'extraits (`preview_url`) opérationnelle.
  - **Redirection 301** : Redirection automatique des anciennes URLs vers les nouvelles.

### 🚀 Fonctionnalités Clés
- **Démo "Atelier des Rêves"** (`StoryDemo.tsx`) : Génération via Gemini API et TTS natif.
- **Inscription Newsletter** (`Newsletter.tsx`) : Protection reCAPTCHA v3 et stockage Firestore.
- **Espace Client (Dashboard)** : 
  - `/dashboard` : Bibliothèque d'histoires achetées.
  - `/dashboard/profile` : Gestion du profil et des préférences.
  - `/dashboard/abonnement` : Gestion de l'abonnement Premium.

### ⚙️ Technique & Sécurité
- **Hébergement** : Firebase App Hosting (Support SSR/ISR).
- **Gestion des Secrets** : 
  - `FIREBASE_ADMIN_PRIVATE_KEY` : Sécurisée et auto-corrigée pour les problèmes de formatage PEM.
  - `ADMIN_PASSWORD` : Migré vers Secret Manager (Mai 2026).
- **SEO & Analytics** : GTM, Axeptio, et Metadata dynamiques fonctionnels.

---

## 2. ⚠️ Ce qui est "Buggé" ou "Risqué" (Incomplete)

Ces points nécessitent une attention particulière ou une action manuelle.

### 🔌 Backend "Hybride" (Hostinger + Firebase)
- **Problème** : Le fichier `api/subscribe.php` n'est pas déployé automatiquement (manuel via Hostinger).
- **Risque** : Décalage entre le code source et la version en production.

### 🧪 Synchronisation Dashboard
- **Observation** : La synchronisation des histoires entre Firestore et l'application est actuellement simulée dans certains composants du Dashboard.
- **Action** : Finaliser l'intégration réelle du service de sync.

---

## 3. 📝 Ce qu'il reste à faire (To Do)

- [ ] **Secret Manager** : Créer physiquement la version du secret `ADMIN_PASSWORD` dans la console Google Cloud.
- [ ] **Nettoyage reCAPTCHA** : Retirer la clé de secours en dur dans `Newsletter.tsx` une fois la variable d'env confirmée à 100%.
- [ ] **Tests E2E** : Ajouter des tests Cypress/Playwright pour le parcours d'achat complet (Audio -> Panier -> Success).
- [ ] **Optimisation Images** : Activer `priority` sur les couvertures d'histoires dans `/audio/[slug]` pour un meilleur LCP.

---
*Dernière mise à jour par l'Agent Antigravity le 10/05/2026.*
