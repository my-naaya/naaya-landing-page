# Suivi de tâche : Création et refonte du hub SEO /blog/ naaya (Direction A)

| Tâche | Description | Fichier(s) | Statut |
| :--- | :--- | :--- | :--- |
| **1. Validation des textes & métadonnées** | Rédaction complète des balises SEO, du H1, des 5 catégories, du bloc CTA et des thématiques | Présentation Phase 2 | ✅ Terminé |
| **2. Base de données des articles (SSOT)** | Création du fichier de données centralisé avec les 5 catégories et 5 articles fondateurs | `src/data/blogArticles.ts` | ✅ Terminé |
| **3. Composant Hero Carnet des Veillées** | Intégration du H1 optimisé, intro avec lien vers `/boutique/` et style carnet de conte | `src/components/blog/BlogHero.tsx` | ✅ Terminé |
| **4. Sélecteur de catégories interactif** | Mise à jour des 5 catégories avec icônes, descriptions et navigation par filtre | `src/components/blog/BlogCategories.tsx` | ✅ Terminé |
| **5. Grille d'articles & Article à la une** | Affichage asymétrique : grand article vedette et grille de cartes avec métadonnées de lecture | `src/components/blog/BlogList.tsx`, `src/components/blog/BlogCard.tsx` | ✅ Terminé |
| **6. Capture liste d'attente connectée** | Formulaire de liste d'attente relié au service `subscribeToNewsletter` et conforme RGPD | `src/components/blog/BlogNewsletter.tsx` | ✅ Terminé |
| **7. Page Hub & Données structurées** | Métadonnées de page (<60 / <155 car.), schema.org `Blog` et `ItemList` | `src/app/(marketing)/blog/page.tsx` | ✅ Terminé |
| **8. Route dynamique d'article & Maillage** | Affichage de l'article individuel, balisage `BlogPosting` et liens retour vers boutique/articles | `src/app/(marketing)/blog/[slug]/page.tsx` | ✅ Terminé |
| **9. Mise à jour du Sitemap XML** | Intégration dynamique des slugs d'articles dans le sitemap pour Google | `src/app/sitemap.ts` | ✅ Terminé |
| **10. Vérification, build & journalisation** | Audit `npm run build`, validation sans erreur (61/61 pages SSG) | `npm run build` | ✅ Terminé |
