# Suivi des Tâches — Chantier 4 : Finitions de Performance et SEO

| # | Tâche | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Enrichissement du Sitemap XML** | `src/app/sitemap.ts` | Ajout de `/professionnels/` et intégration dynamique des histoires audio du catalogue (`/audio/[slug]/`) | ✅ Terminé |
| 2 | **Normalisation des Balises Canoniques** | `src/app/**/page.tsx`, `src/app/**/layout.tsx` | Harmonisation avec `trailingSlash: true` et ajout des balises canonical manquantes (`/audio/[slug]`, `/professionnels/`, `/faq/*`) | ✅ Terminé |
| 3 | **Harmonisation de la Marque « naaya » en SEO** | `src/app/robots.ts`, `src/app/sitemap.ts`, métadonnées SEO | Remplacement de toutes les occurrences « Naaya » en « naaya » dans les titres, descriptions et boutons | ✅ Terminé |
| 4 | **Enrichissement Schema.org JSON-LD** | `src/app/layout.tsx` | Ajout de la définition `WebSite` dans le graphe JSON-LD pour les moteurs de recherche | ✅ Terminé |
| 5 | **Audit LCP & Images** | `src/components/Hero.tsx`, `ShopContent.tsx`, `ProductContent.tsx`, `AudioContent.tsx` | Vérification de la présence de `priority`, `sizes` adaptatifs et `alt` pertinents | ✅ Terminé |
| 6 | **Validation & Tests** | TypeScript, Vitest, `npm run build` | Vérification zéro régression (45/45 tests réussis) et compilation complète des 45 pages | ✅ Terminé |
| 7 | **Journalisation Obsidian** | `2026-09-28 - Journal Antigravity.md` | Ajout de la note de synthèse quotidienne dans Obsidian | ⏳ En cours |
