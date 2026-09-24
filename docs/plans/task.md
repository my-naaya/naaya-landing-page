# Suivi des Tâches — Priorités 8 (Analytics Studio) & 9 (Mise en avant du Studio)

| # | Tâche | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Helper Analytics GTM / GA4** | `src/lib/analytics.ts` | Création d'un module centralisé sécurisé pour pousser les événements dataLayer GTM/GA4 | ✅ Terminé |
| 2 | **Câblage Analytics Studio (Priorité 8)** | `src/app/(admin)/studio/page.tsx` | Câblage des événements du tunnel CRO : `studio_opened`, `story_generation_started`, `story_generated`, `story_audio_preview_played`, `story_draft_saved`, `story_customized_box_added_to_cart` | ✅ Terminé |
| 3 | **Composant Mise en avant Studio Home (Priorité 9)** | `src/components/home/StudioHighlight.tsx` | Création du bloc d'appel à la personnalisation du Studio en 3 étapes avec design system Naaya | ✅ Terminé |
| 4 | **Intégration sur la page d'accueil** | `src/app/(marketing)/page.tsx` | Intégration du bloc StudioHighlight entre l'écoute audio et WhyNaaya | ✅ Terminé |
| 5 | **Mise en avant sur la fiche produit (Priorité 9)** | `src/app/(shop)/produits/[slug]/ProductContent.tsx` | Ajout de l'encadré de personnalisation gratuite au Studio avec bouton CTA et tracking | ✅ Terminé |
| 6 | **Validation & Tests** | TypeScript & Vitest | Contrôle `tsc --noEmit`, 32/32 tests unitaires validés dont `analytics.test.ts` | ✅ Terminé |
| 7 | **Build de production** | `npm run build` | Vérification de la compilation complète Next.js de toutes les 45 pages | ✅ Terminé |
| 8 | **Journalisation Obsidian** | `2026-09-24 - Journal Antigravity.md` | Synthèse quotidienne enregistrée dans Obsidian | ✅ Terminé |
