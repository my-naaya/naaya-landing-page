---
name: remotion-best-practices
description: Fournit les meilleures pratiques, connaissances spécifiques et exemples de code pour l'utilisation de Remotion (création vidéo avec React).
---

# Meilleures Pratiques pour Remotion

Cette compétence rassemble un répertoire complet de connaissances, d'astuces et de modèles de code dédiés au développement avec **Remotion** (la bibliothèque permettant de créer des vidéos via React).

## Quand utiliser cette compétence
Utilisez cette compétence chaque fois que :
- L'utilisateur vous demande de créer, concevoir, modifier ou corriger des animations ou des vidéos générées via Remotion.
- Vous avez besoin d'informations précises sur la manipulation d'assets (vidéos, fichiers audio, polices), l'animation temporelle (keyframing, interpolations) ou le rendu de composants 3D dans le contexte de Remotion.
- Vous faites face à des problèmes d'importation, de synchronisation, d'affichage de sous-titres, ou de rendu avec Tailwind CSS au sein de Remotion.

## Comment l'utiliser
L'agent doit impérativement lire les fichiers de règles individuels pertinents pour trouver des explications détaillées et des exemples de code adaptés au problème avant de proposer une solution.

Les règles sont stockées dans le dossier `rules/` associé à cette compétence (`~/.gemini/antigravity/skills/remotion-best-practices/rules/`).

Voici l'indexation de ces règles pour vous y référer selon les besoins de l'utilisateur :

- `3d.md` : Contenu 3D dans Remotion utilisant Three.js et React Three Fiber.
- `animations.md` : Compétences d'animation fondamentales (keyframing, séquences fixes).
- `assets.md` : Importation d'images, de vidéos, de fichiers audio et de polices.
- `audio.md` : Gestion du son (importation, découpage, volume, vitesse, hauteur).
- `calculate-metadata.md` : Définition dynamique de la durée de composition, des dimensions et des props.
- `can-decode.md` : Vérifier si une vidéo peut être décodée par le navigateur via Mediabunny.
- `charts.md` : Modèles de graphiques et visualisation de données.
- `compositions.md` : Définition des compositions, images fixes (stills), dossiers, props par défaut.
- `display-captions.md` : Affichage de sous-titres et mise en évidence de mots (style TikTok).
- `extract-frames.md` : Extraire des images de vidéos à des horodatages précis avec Mediabunny.
- `fonts.md` : Chargement de Google Fonts et de polices locales.
- `get-audio-duration.md` : Obtenir la durée d'un fichier audio en secondes avec Mediabunny.
- `get-video-dimensions.md` : Obtenir la largeur et la hauteur d'un fichier vidéo avec Mediabunny.
- `get-video-duration.md` : Obtenir la durée absolue d'un fichier vidéo en secondes avec Mediabunny.
- `gifs.md` : Afficher des GIFs synchronisés avec la ligne de temps de Remotion.
- `images.md` : Intégrer des images avec le composant `Img`.
- `import-srt-captions.md` : Importer des fichiers de sous-titres `.srt` à l'aide de `@remotion/captions`.
- `lottie.md` : Intégration des animations Lottie.
- `measuring-dom-nodes.md` : Mesurer les dimensions des éléments DOM à la volée.
- `measuring-text.md` : Mesurer les dimensions du texte, ajuster ou gérer le débordement.
- `sequencing.md` : Schémas de séquençage (délai, découpage, limitation de la durée des éléments).
- `tailwind.md` : Configuration et utilisation de TailwindCSS à l'intérieur de Remotion.
- `text-animations.md` : Exemples d'animations de textes et typographies.
- `timing.md` : Courbes d'interpolation et synchronisation (linéaire, easing, animations "spring").
- `transcribe-captions.md` : Transcription audio pour générer des sous-titres (`whisper`).
- `transitions.md` : Modèles de transitions d'une scène à l'autre.
- `trimming.md` : Couper le début ou la fin des composants de médias/animations.
- `videos.md` : Intégration plus poussée des composants vidéos (volume, boucle, frame-accuracy).

## Bonnes pratiques et Règles
- **Ne jamais "inventer" ou "halluciner" du code Remotion** : Consultez scrupuleusement le fichier Markdown approprié dans le répertoire `rules/` en utilisant l'outil `view_file` avant de rédiger ou de corriger le code de l'utilisateur.
- Gardez une attention stricte au système de gestion des `frames` de Remotion (tel que décrit dans `timing.md` et `animations.md`), et basez vos valeurs sur `useCurrentFrame()` ou `useVideoConfig()`.
