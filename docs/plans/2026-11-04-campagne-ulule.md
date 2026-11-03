# Plan d'implémentation : Landing Page Campagne Ulule (/campagne-ulule/)

**Objectif :** Créer une page dédiée à la campagne de crowdfunding Ulule en dupliquant la page d'accueil de naaya, accessible sur l'URL `/campagne-ulule/`.

**Architecture :** Nouvelle route App Router Next.js dans le groupe marketing `src/app/(marketing)/campagne-ulule/page.tsx`, réutilisant l'ensemble des sections modulaires de la page d'accueil avec des métadonnées SEO et OpenGraph adaptées pour Ulule.

**Stack Technique :** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4.

---

### Tâche 1 : Création de la page marketing /campagne-ulule/

**Fichiers concernés :**
- Créer : `src/app/(marketing)/campagne-ulule/page.tsx`

**Étape 1 : Implémentation du composant de page**
- Duplication des composants de la page d'accueil (`Hero`, `Partners`, `WorldExplorer`, `ComparisonTable`, `StudioHighlight`, `Founder`, `Newsletter`, `FaqAEO`).
- Configuration des métadonnées spécifiques pour la campagne Ulule (balises OpenGraph, Twitter, canonical `/campagne-ulule/`).

### Tâche 2 : Référencement dans le Sitemap

**Fichiers concernés :**
- Modifier : `src/app/sitemap.ts`

**Étape 1 : Ajout de l'URL dans le Sitemap XML**
- Référencement de `https://my-naaya.com/campagne-ulule/` avec priorité 0.9 et fréquence journalière.

### Tâche 3 : Validation du build et vérification de conformité

**Commandes :**
- `npm run build` pour vérifier la génération statique et le typage TypeScript.

### Tâche 4 : Journalisation Obsidian

**Fichiers concernés :**
- Modifier : `/Users/swen/Library/Mobile Documents/iCloud~md~obsidian/Documents/Big/H. Notes Antigravity/2026-11-04 - Journal Antigravity.md`
