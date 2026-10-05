# Suivi des Tâches — Espace Client & Synchronisation Boîte naaya

| # | Tâche / Évolution | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Fonction de renommage Firestore** | `src/services/boxSync.ts` | Ajout de `updateBoxName` pour enregistrer le nom personnalisé de la boîte dans Firestore | ✅ Terminé |
| 2 | **Édition inline du nom de la boîte** | `src/components/dashboard/BoxStatusCard.tsx` | Ajout du mode édition avec validation, sauvegarde Firestore et badge Zéro Onde | ✅ Terminé |
| 3 | **Pack Découverte offert (3 contes)** | `src/components/dashboard/StoriesGrid.tsx` | Affichage immédiat d'un Pack Découverte offert pour tester le transfert même sans achats | ✅ Terminé |
| 4 | **Mini-Lecteur audio d'aperçu direct** | `src/components/dashboard/StoriesGrid.tsx` | Écoute directe des extraits sonores sur chaque carte de conte sans quitter le dashboard | ✅ Terminé |
| 5 | **Francisation & Ambiance naaya** | `src/components/dashboard/Sidebar.tsx`, `page.tsx` | Remplacement de "Customer Dashboard" par "Espace Famille", badge boîte connectée | ✅ Terminé |
| 6 | **Tests unitaires & non-régression** | `tests/boxSync.test.ts`, Vitest | 57/57 tests au vert (8/8 pour boxSync), 0 erreur TypeScript, build Next.js 100% OK | ✅ Terminé |
| 7 | **Journalisation Obsidian** | `2026-10-05 - Journal Antigravity.md` | Enregistrement de la note de synthèse dans Obsidian | ⏳ En cours |
