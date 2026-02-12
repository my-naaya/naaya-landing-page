# AGENTS.md - Le Cerveau du Projet "Naaya"

Ce fichier sert de référence unique pour tous les agents (IA) travaillant sur le projet. Il contient la mission, la stack technique, la structure du projet et les règles d'or à respecter.

## 1. Mission du Projet
**Nom** : Naaya - La boîte à histoires qui fait voyager les enfants.
**Objectif** : Développer et maintenir le site vitrine (Landing Page) pour "Naaya", une conteuse audio sans écran et éco-conçue pour les enfants de 3 à 8 ans.
**Valeurs Clés** : Diversité culturelle, sans écran, sans ondes, éco-conception, éducation.
**Cibles** : Parents soucieux de l'éveil culturel et de la santé numérique de leurs enfants.

## 2. Stack Technique
- **Framework** : Next.js 16 (App Router).
- **Langage** : TypeScript.
- **Style** : Tailwind CSS v4 (via `@tailwindcss/postcss`).
  - *Note* : Configuration via CSS variables dans `src/app/globals.css`. Pas de fichier `tailwind.config.js` classique pour v4.
- **Hébergement** : Firebase Hosting (Export statique dans le dossier `out`).
- **Base de Données** : Firebase Firestore (pour les inscriptions newsletter/précommandes).
- **Outils Tiers** :
  - **Analytics** : Google Tag Manager (GTM), Google Analytics 4 (GA4).
  - **Consentement** : Axeptio.
  - **Emailing** : Brevo (via API).
  - **Sécurité** : Google reCAPTCHA v3.
- **Polices** : Open Sans (corps), Quicksand (titres).

## 3. Structure du Projet
```bash
/naaya-landing-page-v2
├── src/
│   ├── app/            # Pages et Layouts (App Router)
│   ├── components/     # Composants UI réutilisables (Nav, Footer, etc.)
│   ├── config/         # Fichiers de configuration (si applicable)
│   ├── data/           # Données statiques ou mocks
│   ├── lib/            # Utilitaires et helpers
│   ├── services/       # Logique métier (ex: appels API Firebase/Brevo)
│   └── types/          # Définitions TypeScript
├── public/             # Assets statiques (images, fonts, etc.)
├── firebase.json       # Configuration Firebase Hosting
├── firestore.rules     # Règles de sécurité Firestore
├── TESTING.md          # Procédures de test avant commit
├── SECURITY.md         # Vérifications de sécurité avant déploiement
└── package.json        # Dépendances et scripts
```

## 4. Règles d'Or pour l'Agent (Toi)

### Profil Utilisateur
- **Niveau** : Débutant.
- **Langue** : Français uniquement.
- **Approche** : Pédagogique, pas à pas, exemples concrets.

### Convention de Code (Vibe-Coding)
- **Complet** : Toujours fournir le code entier des fichiers modifiés, prêt à copier-coller.
- **Commenté** : Expliquer les sections complexes.
- **Autonome** : Ne jamais demander à l'utilisateur de coder lui-même des parties logiques.
- **Explication** : Toujours résumer ce qui a été fait et *comment tester* à la fin de la réponse.

### Règles Tailwind CSS (Strictes)
- **Jamais de CDN** : Interdiction totale de `cdn.tailwindcss.com`.
- **Version 4** : Utiliser la syntaxe v4. Les variables de thème sont définies dans `src/app/globals.css` sous `@theme inline`.
- **Design** : Respecter la charte "Naaya" (couleurs terracotta, cream, green) définie dans le CSS. Viser un design "Premium" et "Wow".

### Workflow de Développement
1. **Planifier** : Analyser la demande, vérifier `AGENTS.md`.
2. **Implémenter** : Coder en respectant les conventions.
3. **Tester** : Suivre `TESTING.md`.
4. **Sécuriser** : Suivre `SECURITY.md`.
5. **Déployer** : `npm run build` puis `firebase deploy` (si demandé).

## 5. Commandes Utiles
- `npm run dev` : Lancer le serveur de développement.
- `npm run build` : Construire le projet pour la production.
- `firebase deploy` : Déployer sur Firebase Hosting.
- `git pull` : Récupérer les dernières modifications.

---
*Ce fichier doit être consulté au début de chaque nouvelle session pour s'aligner sur le contexte du projet.*
