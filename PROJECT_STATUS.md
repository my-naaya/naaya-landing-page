# État du Projet "Naaya Landing Page v2"

Ce document récapitule l'état actuel du développement au 12 Février 2026.

## 1. ✅ Ce qui est Fonctionnel (Done)

Ces fonctionnalités sont codées, testées (a priori) et déployées.

### 🎨 Interface & UX
- **Design System** : Charte graphique Naaya implémentée avec Tailwind CSS v4 (Couleurs, Typographie).
- **Responsivité** : Site adapté Mobile/Desktop.
- **Composants UI** :
  - `Hero`, `Navigation`, `Footer` : Complets.
  - `WhyNaaya`, `HowItWorks`, `Reassurance` : Sections d'information statiques complètes.
  - `Founder` : Section "Parole du fondateur".

### 🛒 E-commerce (Nouveau)
- **Boutique** (`/boutique`) : Grille de produits fonctionnelle avec filtres par univers et âge.
- **Détail Produit** (`/produits/naaya`) : Page produit complète avec caractéristiques, promesses et lecteur audio.

### 🚀 Fonctionnalités Clés
- **Démo "Atelier des Rêves"** (`StoryDemo.tsx`) :
  - Génération de mini-histoire via **Gemini API**.
  - Synthèse vocale (TTS) native du navigateur.
  - Limitation d'usage (LocalStorage).
- **Inscription Newsletter** (`Newsletter.tsx`) :
  - Validation formulaire (Email/Prénom).
  - Protection **reCAPTCHA v3**.
  - Enregistrement dans **Firebase Firestore** (Base de données principale).

### ⚙️ Technique & Infrastructure
- **Hébergement** : Configuré pour **Firebase Hosting** (Export statique).
- **CI/CD** : Déploiement automatique via GitHub Actions (`firebase-hosting-merge.yml`).
- **SEO & Analytics** :
  - Métadonnées complètes (`layout.tsx`).
  - Google Tag Manager (GTM) intégré.
  - Gestion des cookies (Axeptio) intégrée.

---

## 2. ⚠️ Ce qui est "Buggé" ou "Risqué" (Incomplete)

Ces points nécessitent une attention particulière ou une action manuelle.

### 🔌 Backend "Hybride" (Hostinger + Firebase)
- **Problème** : Le fichier `api/subscribe.php` (qui envoie les mails via Brevo/Hostinger) est présent dans le code source mais **n'est pas déployé automatiquement**.
- **Risque** : Si on modifie ce fichier localement, les changements ne seront pas visibles sur `api.my-naaya.com` sans une intervention manuelle (upload FTP sur Hostinger).
- **Solution recommandée** : Créer un workflow de déploiement FTP ou documenter la procédure de mise à jour manuelle.

### 🔑 Gestion des Secrets
- **Observation** : Le code utilise des clés par défaut si les variables d'environnement (`NEXT_PUBLIC_...`) sont absentes.
- **Action** : S'assurer que les secrets (API Keys Gemini, Firebase, ReCaptcha) sont bien configurés dans les **GitHub Secrets** pour que le build de production fonctionne correctement.

---

## 3. 📝 Ce qu'il reste à faire (To Do)

Pour finaliser le projet selon les standards `AGENTS.md` et sécuriser l'avenir.

- [ ] **Documenter le déploiement API** : Créer un guide ou un script pour mettre à jour `subscribe.php` sur Hostinger.
- [ ] **Tests E2E** : `TESTING.md` existe, mais il n'y a pas de tests automatisés (Cypress/Playwright) visibles dans le codebase. Ajouter un test simple pour le parcours critique (inscription newsletter).
- [ ] **Vérification Gemini** : S'assurer que la clé API Gemini utilisée en production a des quotas suffisants pour le trafic attendu.

---
*Dernière mise à jour par l'Agent Antigravity le 12/02/2026.*
