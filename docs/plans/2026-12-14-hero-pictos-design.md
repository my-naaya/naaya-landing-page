# Design : Intégration de 6 pictos `.svg` en arrière-plan du Hero

**Date :** 2026-12-14
**Statut :** Validé par Swen

## Objectif

Intégrer 6 pictos vectoriels `.svg` issus du kit graphique de refonte (`Pictos/Couleurs/Svg`) dans le bloc d'accueil principal (`Hero`) de la page d'accueil, afin de renforcer l'univers artisanal et chaleureux de `naaya` sans jamais recouvrir un texte ou une image.

## Sélection des 6 pictos

1. `picto-fusee.svg` (`Pictos couleurs-01.svg`) : imaginaire et aventure
2. `picto-coeur.svg` (`Pictos couleurs-05.svg`) : moments de partage
3. `picto-sans-ecran.svg` (`Pictos couleurs-07.svg`) : sans écran
4. `picto-feuille.svg` (`Pictos couleurs-09.svg`) : éco-conception
5. `picto-boite-outils.svg` (`Pictos couleurs-13.svg`) : 100% réparable
6. `picto-globe.svg` (`Pictos couleurs-15.svg`) : diversité culturelle et ouverture au monde

## Architecture & Placement

- **Assets statiques** : copiés dans `public/assets/pictos/`.
- **Composant dédié** : `src/components/home/HeroBackgroundPictos.tsx`, rendu en calque `absolute inset-0 z-0 pointer-events-none select-none overflow-hidden`, strictement derrière la grille de contenu (`relative z-10`).
- **Portée** : activé uniquement sur la page d'accueil (`src/app/(marketing)/page.tsx`) via la prop optionnelle `showBackgroundPictos` sur `Hero` (défaut `false` pour ne pas altérer `/campagne-ulule/` ni `/salon/`).
- **Placement sans chevauchement** :
  - Mobile (`< 768px`) : 2 pictos dans les zones libres (coin haut-droit au-dessus du H1, coin bas-droit dans le padding bas).
  - Tablette / Desktop (`md:` et `xl:`) : 6 pictos répartis dans les bandes hautes/basses libres et la marge droite, avec opacité douce (`opacity-65` à `opacity-75`) et rotations légères.
- **Accessibilité** : `aria-hidden="true"`, `alt=""`, respect automatique de `prefers-reduced-motion`.
