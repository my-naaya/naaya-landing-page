# AGENTS.md - Le Cerveau du Projet "Naaya"

Ce fichier sert de référence unique pour tous les agents (IA) travaillant sur le projet. Il contient la mission, la stack technique, la structure du projet et les règles d'or à respecter.

## Maintenance des compétences
L'agent doit s'assurer que les compétences agentiques Firebase sont à jour. Si nécessaire, suggérer à l'utilisateur d'exécuter la commande suivante dans le terminal :
`npx skills update --all`

## Mission du Projet
**Nom** : naaya - La boîte à histoires qui fait voyager les enfants.
**Objectif** : Développer et maintenir le site vitrine (Landing Page) pour "naaya", une conteuse audio sans écran et éco-conçue pour les enfants de 3 à 8 ans.
**Règle de marque** : Toujours écrire "naaya" en minuscules (jamais "Naaya"), y compris en début de phrase ou dans les titres selon l'identité de marque.
**Valeurs Clés** : Diversité culturelle, sans écran, sans ondes, éco-conception, éducation.
**Cibles** : Parents soucieux de l'éveil culturel et de la santé numérique de leurs enfants.

## Profil Utilisateur
- **Niveau** : Débutant.
- **Langue** : Français uniquement.
- **Approche** : Pédagogique, pas à pas, exemples concrets.

## Structure du Projet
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

## Règles Tailwind CSS (Strictes)
- **Jamais de CDN** : Interdiction totale de `cdn.tailwindcss.com`.
- **Version 4** : Utiliser la syntaxe v4. Les variables de thème sont définies dans `src/app/globals.css` sous `@theme inline`.
- **Design** : Respecter la charte "Naaya" (couleurs terracotta, cream, green) définie dans le CSS. Viser un design "Premium" et "Wow".

## 1. STACK TECHNIQUE (Modern & AI-Ready)
- Framework: Next.js 16.1.6 (App Router)
- UI: React 19.2.3
- Database: Firestore 12.9.0 (Région eur3)
- Style: Tailwind CSS v4.0 (Configuration via CSS Variables dans globals.css)
- AI: AI SDK (@ai-sdk/google, @ai-sdk/react)
- Utils: Sonner (Toasts), Brevo (Emails), Firebase Admin (Server-side)

## 2. DESIGN SYSTEM & TOKENS (@theme)
- Terracotta: #e94e16 (Action/Vibrant)
- Cream: #fffce8 (Background doux)
- Dark Green: #1a281f (Texte & Footer)
- Naaya Yellow: #f6deae (Accents)
- Typography: Headers: 'Quicksand' | Body: 'Spline Sans'
- Spacing Buttons: sm (px-4 py-2), md (px-6 py-3), lg (px-8 py-4)

## 3. COMPONENT PATTERNS
- Border Radius: Buttons (rounded-full), Cards (rounded-2xl).
- Shadows: Interactive (shadow-naaya-terracotta/20), Elevated (shadow-naaya-dark/10).
- Micro-interactions: transition-all duration-200, active:scale-[0.98], hover:-translate-y-0.5.
- Specific Animations: Use 'float', 'blob', or 'soft-pulse' classes.

## 4. INFRASTRUCTURE & RULES
- Hosting: Firebase (Static export path: /out).
- Config: Variables via NEXT_PUBLIC_. Init in src/lib/firebase.ts.
- Deployment: Cloud Functions in europe-west1.
- GTM & Axeptio: Respect strict CSP defined in firebase.json.

## 5. Commandes Utiles
- npm run dev : Lancer le serveur de développement.
- npm run build : Construire le projet pour la production.
- firebase deploy : Déployer sur Firebase Hosting.
- git pull : Récupérer les dernières modifications.

## 6. Workflow de Développement
1. Planifier : Analyser la demande, vérifier AGENTS.md.
2. Implémenter : Coder en respectant les conventions.
3. Tester : Suivre TESTING.md.
4. Sécuriser : Suivre SECURITY.md.
5. Déployer : npm run build puis firebase deploy (si demandé).
6. Journaliser dans Obsidian : Créer obligatoirement une note de synthèse dans Obsidian après chaque mission finalisée.

## 6.1 Automatisation Obsidian (Obligatoire après chaque mission)
- **Emplacement cible** : `/Users/swen/Library/Mobile Documents/iCloud~md~obsidian/Documents/Big/H. Notes Antigravity`
- **Format du nom de fichier** : `YYYY-MM-DD - Journal Antigravity.md` (1 seule note par jour).
- **Règle multi-missions** : S'il y a plusieurs missions dans la même journée, **ne pas créer de nouveau fichier** mais **ajouter une nouvelle section** à la suite dans le fichier du jour.
- **Règle de rédaction** : Style ultra-concis (bullet points directs, sans verbiage). Pas d'heure dans les titres.
- **Structure exacte de chaque entrée** :
  ```markdown
  ### [Titre court de la mission]

  - **Objectif** : 1 phrase simple.
  - **Fait** : actions clés en quelques puces.
  - **Fichiers** : liste des fichiers touchés.
  ```

## 7. Convention de Code (Vibe-Coding)
- Complet : Toujours fournir le code entier des fichiers modifiés, prêt à copier-coller.
- Commenté : Expliquer les sections complexes.
- Autonome : Ne jamais demander à l'utilisateur de coder lui-même des parties logiques.
- Explication : Toujours résumer ce qui a été fait et comment tester à la fin de la réponse.

## 8. COMPÉTENCES ACTIVES (@skills)
Les compétences suivantes sont installées dans `skills/` et doivent être utilisées par les agents pour garantir la qualité :
- **Design & UI**: `frontend-design`, `mobile-design`, `ui-ux-pro-max`, `shadcn-ui`, `interface-design`.
- **Contenu & Marketing**: `copywriting`, `content-creator`, `marketing-psychology`, `email-sequence`, `page-cro`, `ab-test-setup`.
- **SEO**: `seo-audit`, `seo-expert`, `seo-content-writer`.
- **Développement & Audit**: `nextjs-best-practices`, `react-components`, `ecommerce-solid-audit`.
- **Firebase**: `firebase-basics`, `firebase-hosting-basics`, `firebase-firestore-standard`, `firestore-security-rules-auditor`.
- **Workflow AI**: `concise-planning`, `lint-and-validate`, `kaizen`, `analytics-tracking`.

## 9. RÈGLES DE SÉCURITÉ CRITIQUES
- **PROTECTION DU .ENV.LOCAL** : Il est strictement INTERDIT de modifier, d'écraser ou de réinitialiser le fichier `.env.local` de manière automatique. Ce fichier contient des clés privées (Brevo, Firebase, Gemini) saisies manuellement par l'utilisateur. Toute modification doit être validée explicitement ou faite par petits morceaux (chunks) sans toucher aux valeurs existantes.

---
**RÈGLE D'OR**
Ce fichier doit être consulté au début de chaque nouvelle session pour s'aligner sur le contexte du projet.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
