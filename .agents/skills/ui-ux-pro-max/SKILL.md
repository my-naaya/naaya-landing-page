---
name: ui-ux-pro-max
description: Guide l'agent pour concevoir des UI/UX professionnels sur de multiples plateformes en utilisant une base de données locale. Fournit des systèmes de design complets, des palettes de couleurs exactes et les meilleures pratiques.
---

# UI UX Pro Max

Cette compétence fournit un moteur d'intelligence de conception (Design Intelligence) pour générer instantanément des bonnes pratiques UX, 67 styles d'interfaces, 96 palettes de couleurs, des polices typographiques complètes et plus de 100 règles de raisonnement par industrie via une base de données BM25 locale. 

## Quand utiliser cette compétence
Utilisez cette compétence chaque fois que :
- L'utilisateur vous demande de créer, concevoir ou implémenter une interface utilisateur (Landing Page, UI, Dashboard, App, etc.) "from scratch" ou avec un haut niveau de qualité.
- L'utilisateur demande des recommandations de design, d'UI, de couleurs, de polices, ou encore des bonnes pratiques spécifiques à un domaine (SaaS, E-commerce, Fintech, Healthcare, etc.).
- Vous avez besoin d'élaborer un système de design ("Design System") cohérent avant de générer le code source d'un projet web ou mobile.
- Les requêtes UI/UX s'adressent à une stack technologique spécifique.

## Comment l'utiliser

Les scripts de cette compétence se trouvent dans le répertoire local de l'agent : `~/.gemini/antigravity/skills/ui-ux-pro-max/scripts/`

Passez toujours par le script `search.py` avec `python3` pour interroger la base de données de connaissances et créer l'interface parfaite pour l'utilisateur. Ne devinez pas la charte graphique : basez-vous toujours sur les recommandations générées.

### 1. Génération d'un Design System Complet (Recommandé)
Saisissez la description du projet pour obtenir les couleurs, typographies, styles, espacements, et éléments à éviter (anti-patterns) :
```bash
python3 ~/.gemini/antigravity/skills/ui-ux-pro-max/scripts/search.py "Dashboard pour application Fintech" --design-system -p "NomDuProjet"
```
*Note : Les conseils générés comprennent les polices (Google Fonts), la palette hexa exacte, ainsi que les descriptions d'effets à implémenter en CSS.*

### Sauvegarde du Design System
Pour conserver ce design au sein d'un document maître local :
```bash
python3 ~/.gemini/antigravity/skills/ui-ux-pro-max/scripts/search.py "Landing page E-commerce" --design-system -p "MonProjet" --persist --format markdown --output-dir "/chemin/vers/le/dossier/du/projet"
```
Cela créera un fichier `MASTER.md` qui servira de référence pour le code UI !

### 2. Recherche ciblée sur un domaine
Si vous cherchez un conseil rapide sur un élément spécifique de design :
```bash
python3 ~/.gemini/antigravity/skills/ui-ux-pro-max/scripts/search.py "minimalisme urbain" --domain style
python3 ~/.gemini/antigravity/skills/ui-ux-pro-max/scripts/search.py "élégant sans serif" --domain typography
python3 ~/.gemini/antigravity/skills/ui-ux-pro-max/scripts/search.py "santé et médical" --domain color
```
Domaines autorisés : `style`, `color`, `typography`, `landing`, `chart`, `product`, `ux`.

### 3. Recherche spécifique à une stack
Si vous cherchez comment implémenter un élément graphique respectant l'ergonomie (UX) propre à un framework :
```bash
python3 ~/.gemini/antigravity/skills/ui-ux-pro-max/scripts/search.py "form validation" --stack react
python3 ~/.gemini/antigravity/skills/ui-ux-pro-max/scripts/search.py "accesibilite aria" --stack html-tailwind
```
Stacks valides : `html-tailwind`, `react`, `nextjs`, `astro`, `vue`, `nuxtjs`, `nuxt-ui`, `svelte`, `swiftui`, `react-native`, `flutter`, `shadcn`, `jetpack-compose`.

## Bonnes pratiques et Règles
- **N'inventez pas les palettes ou polices d'une industrie.** Utilisez l'outil `search.py --design-system` avant de coder toute interface majeure, et respectez scrupuleusement les contraintes qui en ressortent. 
- **Tests d'accessibilité :** Pensez à vérifier le ratio de contraste des couleurs générées pour rester conforme à la norme WCAG AA. L'outil vous le signalera souvent dans la section "anti-patterns".
- **Compréhension :** Traitez le résultat en l'adaptant pour qu'il réponde directement à la vision de l'utilisateur, tout en conservant l'expertise pointue formulée par cette compétence !
