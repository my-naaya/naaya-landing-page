# Plan d'implémentation : 6 pictos SVG en arrière-plan du Hero

**Objectif :** Ajouter 6 pictos `.svg` en arrière-plan (`z-0`) du composant `Hero` sur la page d'accueil sans aucun chevauchement avec le texte ou les images.

**Architecture :** Copier 6 fichiers `.svg` sélectionnés vers `public/assets/pictos/`, créer un composant décoratif isolé `src/components/home/HeroBackgroundPictos.tsx` (`aria-hidden="true"`, `z-0`, `pointer-events-none`), l'activer via une prop `showBackgroundPictos` sur `src/components/Hero.tsx` depuis `src/app/(marketing)/page.tsx`, et vérifier par tests unitaires, `impeccable detect`, contrôle visuel navigateur et `npm run build`.

**Stack Technique :** Next.js 16 (App Router), React 19, Tailwind CSS v4, Vitest, Testing Library.

---

### Tâche 1 : Copier les 6 pictos `.svg` dans `public/assets/pictos/`

**Fichiers concernés :**
- Créer : `public/assets/pictos/picto-fusee.svg`
- Créer : `public/assets/pictos/picto-coeur.svg`
- Créer : `public/assets/pictos/picto-sans-ecran.svg`
- Créer : `public/assets/pictos/picto-feuille.svg`
- Créer : `public/assets/pictos/picto-boite-outils.svg`
- Créer : `public/assets/pictos/picto-globe.svg`

### Tâche 2 : Créer le composant `HeroBackgroundPictos.tsx` et le test associé

**Fichiers concernés :**
- Créer : `tests/hero.pictos.test.tsx`
- Créer : `src/components/home/HeroBackgroundPictos.tsx`

### Tâche 3 : Intégrer `HeroBackgroundPictos` dans `Hero.tsx` et activer sur la page d'accueil

**Fichiers concernés :**
- Modifier : `src/components/Hero.tsx`
- Modifier : `src/app/(marketing)/page.tsx`

### Tâche 4 : Vérifications qualité, sécurité, visuelle et build

- Exécuter `npm test` (ou `npx vitest run tests/hero.pictos.test.tsx`)
- Exécuter `impeccable detect --json src/components/Hero.tsx src/components/home/HeroBackgroundPictos.tsx`
- Vérifier visuellement sur navigateur local (`375px` mobile et `1280px`/`1440px` desktop) qu'aucun picto ne touche un texte ou une image
- Exécuter `npm run lint` et `npm run build`
