# Suivi de tâche : Intégration de la PWA (Progressive Web App) naaya

| Tâche | Description | Fichier(s) | Statut |
| :--- | :--- | :--- | :--- |
| **1. Pack d'icônes PWA** | Génération des formats 192x192, 512x512, maskable et apple-touch-icon à partir du logo officiel | `public/icons/*`, `public/apple-touch-icon.png` | ✅ Terminé |
| **2. Fichier Manifest Next.js** | Création du manifest typé Next.js avec métadonnées, charte couleur naaya et icônes | `src/app/manifest.ts` | ✅ Terminé |
| **3. Métadonnées Apple & Viewport** | Configuration `viewport`, `themeColor` et métadonnées iOS dans le layout racine | `src/app/layout.tsx` | ✅ Terminé |
| **4. Composant Bannière d'Installation** | Composant discret proposant l'installation aux parents (Android en 1 clic, Safari iOS guidé) | `src/components/pwa/PwaInstallBanner.tsx` | ✅ Terminé |
| **5. Validation & Tests** | Vérification du typage, build de production (54/54 pages statiques) et inspection du manifest | `npm run build`, `manifest.webmanifest` | ✅ Terminé |
| **6. Journalisation Obsidian Knox** | Journalisation de la mission dans la note du jour | `_Hermes/Journal/2026-11-06 - Journal Antigravity.md` | ✅ Terminé |
