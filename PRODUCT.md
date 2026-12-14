# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Utilisateurs principaux** : parents et grands-parents francophones soucieux de l'éveil culturel, de l'imaginaire et de la santé numérique de leurs enfants de 3 à 8 ans.
- **Utilisateurs secondaires** : professionnels de l'enfance, écoles, crèches, médiathèques et partenaires B2B (via `/professionnels/`).

## Product Purpose

Présenter **naaya**, une boîte à histoires audio sans écran, sans ondes et éco-conçue pour les 3 à 8 ans, et convertir les visiteurs vers la pré-commande / le lancement Ulule et la liste d'attente. Le site permet également de découvrir des extraits de contes multiculturels, explorer le catalogue boutique (`/boutique/`, `/produits/[slug]/`, `/audio/[slug]/`), personnaliser des récits via le studio vocal (`/studio/`) et gérer l'espace famille (`/dashboard/`).

## Positioning

naaya est une conteuse audio 100% sans écran, sans ondes en écoute, éco-conçue et réparable en France, centrée nativement sur la diversité culturelle (récits d'Afrique, des Caraïbes, d'Asie, des Amériques, d'Europe et d'Océanie) et enrichie d'un studio de personnalisation avec la voix des proches.

## Operating Context

Application Next.js 16 (App Router) avec Tailwind CSS v4 hébergée sur Firebase App Hosting, appuyée sur Firestore (`eur3`), Stripe (acompte de réservation 30 € sur 69,99 € / commandes), Brevo (emails et liste d'attente) et Axeptio/GTM :
- **Vitrine & acquisition** : `/` (accueil en 5 actes : Hero, Partenaires, WorldExplorer des 6 régions, Comparatif, Studio, Fondateur, Réservation, FAQ), `/campagne-ulule/`, `/notre-histoire/`, `/notre-mission/`, `/partenaires/`, `/blog/`, `/faq/`, `/contact/`, `/jeu-concours/`, `/professionnels/`.
- **Catalogue & tunnel de commande** : `/boutique/`, `/produits/[slug]/`, `/audio/[slug]/`, `/panier/`, `/checkout/`, `/success/`.
- **Espace membre, studio & admin** : `/connexion/`, `/dashboard/`, `/abonnement/`, `/audios/`, `/studio/`, `/enregistrer/[storyId]/`, `/naaya-admin-control/`.

## Capabilities and Constraints

- **Priorité commerciale confirmée** : pré-commande / lancement Ulule et liste d'attente en priorité (réservation avec acompte et inscription lancement).
- **Périmètre de refonte visuelle** : ensemble du site (vitrine, boutique, blog, espace client, studio et admin).
- **Typographie conservée** : `Amatic SC` (titres) et `Work Sans` (corps de texte).
- **Contraintes techniques & légales** : respect strict de la CSP dans `firebase.json`, conformité RGPD biométrique pour les voix (`docs/rgpd-conformite-biometrique.md`), protection stricte de `.env.local`, interdiction des styles inline pour couleurs/polices (`docs/typography.md`).

## Brand Commitments

- **Orthographe de la marque** : toujours écrire `naaya` en minuscules, même en début de phrase ou dans les titres.
- **Langue** : français uniquement.
- **Direction colorimétrique choisie** : approche « Identité colorée structurée » sur fond `#fffce8`, `#e96652` comme couleur identitaire d'action, `#3c3c3b` comme neutre sombre principal, `#fbe09f` comme couleur de surlignement / fond d'accent principal, et 5 couleurs secondaires (`#e893a7`, `#4476b3`, `#469c4b`, `#00a4d8`, `#f8cc5f`) avec leurs 7 nuances (dont `#f1bfd4` dans la gamme rose) assignées par univers (continents, étapes, catégories).
- **Chemin de réalisation** : `code-first` validé (refonte directe dans le code existant avec conservation de la structure et des polices `Amatic SC` + `Work Sans`).

## Evidence on Hand

- Assets visuels officiels dans `public/assets/` (`naaya_storyteller_box.png`, `header-child.webp`, `christopher-nsiangani.webp`, `logo-naaya.webp`, `logo-ulule.webp`, logos partenaires).
- Extraits sonores des 6 régions dans `public/audio/ambiances/`.
- Audit UX/UI existant : `.impeccable/critique/2026-10-28T18-36-40Z__src-app-marketing-page-tsx.md`.
- Ne jamais fabriquer de faux témoignages, avis clients, partenaires ou chiffres non présents dans les données du projet.

## Product Principles

- **Chaleur & clarté enfantine sans froideur B2B** : chaque bloc doit évoquer un objet d'éveil chaleureux, jamais un tableau logiciel austère.
- **Conversion sans confusion** : le parcours pré-commande / Ulule doit rester lisible dès le premier écran.
- **Couleurs porteuses de sens** : les 6 familles de couleurs structurent les univers (continents, états, catégories) au lieu d'être décoratives.
- **Accessibilité systématique** : contraste >= 4.5:1 sur les textes et formulaires, zones cliquables >= 44px, respect de `prefers-reduced-motion`.

## Accessibility & Inclusion

- Contraste texte minimum WCAG AA (>= 4.5:1) : privilégier `#3c3c3b` (10.7:1 sur `#fffce8`) et `#6f6f6e` (4.87:1 sur `#fffce8`) pour les textes, ainsi que les nuances foncées de chaque gamme (`#873d2e`, `#bf5543`, `#2b4a70`, `#2d6831`, `#0d7396`, `#a66b79`) pour les textes et badges sur fond clair.
- Respect de `prefers-reduced-motion` et navigation clavier complète (lien d'évitement `#main-content` conservé).
