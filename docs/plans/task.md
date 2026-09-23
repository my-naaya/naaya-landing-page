# Suivi des Tâches — Harmonisation de l'espacement Menu - Header

| # | Page / Composant | Fichiers concernés | Spécification d'espacement harmonisé | Statut |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Boutique** | `src/app/(shop)/boutique/ShopContent.tsx` | Remplacement de `pt-24 md:pt-32` par `pt-8 md:pt-12 pb-12` | ✅ Terminé |
| 2 | **Professionnels (B2B)** | `src/app/(marketing)/professionnels/page.tsx` | Remplacement du double padding `pt-24 md:pt-28` et `py-12 md:py-20` par `pt-8 md:pt-12 pb-12 md:pb-16` | ✅ Terminé |
| 3 | **FAQ & Sous-catégories** | `src/app/(marketing)/faq/FAQClient.tsx`, `commandes/CategoryClient.tsx`, `technique/CategoryClient.tsx`, `utilisation/CategoryClient.tsx` | Remplacement de `<main className="... pt-24 md:pt-32 ...">` par `<div className="... pt-8 md:pt-12 pb-16 ...">` (suppression balise `<main>` redondante) | ✅ Terminé |
| 4 | **Blog (Accueil & Articles)** | `src/components/blog/BlogHero.tsx`, `src/app/(marketing)/blog/page.tsx`, `src/app/(marketing)/blog/[slug]/page.tsx` | Remplacement de `pt-32` par `pt-8 md:pt-12 pb-12 md:pb-16` et harmonisation du layout | ✅ Terminé |
| 5 | **Contact** | `src/app/(marketing)/contact/page.tsx` | Remplacement de `pt-16 pb-12` par `pt-8 md:pt-12 pb-12` | ✅ Terminé |
| 6 | **Notre Histoire & Notre Mission** | `src/app/(marketing)/notre-histoire/page.tsx`, `src/app/(marketing)/notre-mission/page.tsx` | Remplacement de `py-20` et `py-20 md:py-32` par `pt-8 md:pt-12 pb-16 md:pb-20` | ✅ Terminé |
| 7 | **Partenaires** | `src/app/(marketing)/partenaires/page.tsx` | Remplacement de `py-12 md:py-20` par `pt-8 md:pt-12 pb-12 md:pb-20` | ✅ Terminé |
| 8 | **Abonnement & Succès** | `src/app/(dashboard)/abonnement/AbonnementContent.tsx`, `src/app/(dashboard)/success/SuccessContent.tsx` | Remplacement de `pt-20 lg:pt-28` par `pt-8 md:pt-12` | ✅ Terminé |
| 9 | **Fiche Produit & Audio** | `src/app/(shop)/produits/[slug]/ProductContent.tsx`, `src/app/(shop)/audio/[slug]/AudioContent.tsx` | Harmonisation du padding haut (`pt-8 md:pt-12`) | ✅ Terminé |
| 10 | **Pages Légales** | `src/components/LegalLayout.tsx` | Remplacement de `py-20 pt-32 md:py-32` par `pt-10 md:pt-14 pb-14 md:pb-20` | ✅ Terminé |
| 11 | **Studio Naaya** | `src/app/(admin)/studio/page.tsx` | Ajustement de `py-6` vers `pt-8 md:pt-10 pb-12` pour une respiration équilibrée | ✅ Terminé |
| 12 | **Validation & Tests** | `npm run test:api`, `npx tsc --noEmit`, `npm run build` | Vérification absence de régressions ou de linter errors | ✅ Terminé |
| 13 | **Serveur Dev & Obsidian** | `npm run dev` & journal Obsidian | Démarrage localhost:3000 et mise à jour de la note quotidienne | ✅ Terminé |
