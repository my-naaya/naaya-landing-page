# Suivi des Tâches — Chantier 3 : Synchronisation réelle de la boîte naaya (/dashboard)

| # | Tâche | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Modèle & Service de synchronisation** | `src/services/boxSync.ts` | Création du service Firestore pour lire/écrire l'état de la boîte (`syncedStoryIds`, `lastSyncedAt`, `storage`, `boxName`) | ✅ Terminé |
| 2 | **Statut visuel & En-tête de la boîte naaya** | `src/components/dashboard/BoxStatusCard.tsx`, `SyncButton.tsx` | Composant d'état de la boîte (batterie, Wi-Fi, stockage utilisé, date de dernière synchro) | ✅ Terminé |
| 3 | **Flux de synchronisation dans le Dashboard** | `src/app/(dashboard)/dashboard/page.tsx` | Remplacement de la simulation fictive par la synchronisation réelle des histoires achetées et créées au Studio | ✅ Terminé |
| 4 | **Badges & Actions par histoire dans la bibliothèque** | `src/components/dashboard/StoriesGrid.tsx` | Ajout des badges "Sur la boîte" / "Prête à transférer" et boutons individuels d'ajout/retrait de la boîte | ✅ Terminé |
| 5 | **Validation & Tests unitaires** | `tests/boxSync.test.ts`, Vitest, `npm run build` | Vérification de la persistance Firestore, 51/51 tests passés et build de production réussi | ✅ Terminé |
| 6 | **Journalisation Obsidian** | `2026-09-28 - Journal Antigravity.md` | Ajout du compte-rendu dans le journal quotidien Obsidian | ✅ Terminé |
