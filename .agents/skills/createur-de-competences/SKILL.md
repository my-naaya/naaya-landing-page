---
name: createur-de-competences
description: Guide l'agent pour concevoir de nouvelles compétences (skills) structurées, claires et réutilisables, conformément aux bonnes pratiques d'Antigravity, tout en respectant l'usage exclusif du français.
---

# Créateur de compétences

Cette compétence définit une méthode standardisée et efficace pour générer de nouvelles capacités d'agent (skills). Elle permet de structurer la connaissances et les processus complexes en paquets réutilisables.

## Quand utiliser cette compétence
Utilisez cette compétence chaque fois que :
- Vous devez automatiser ou structurer un flux de travail récurrent (ex: déploiement, audit, gestion de contenu).
- L'utilisateur demande explicitement la création d'une nouvelle "compétence" (skill).
- Vous souhaitez isoler un ensemble de scripts et d'instructions pour une tâche technique spécifique.

## Comment l'utiliser
Chaque compétence créée doit suivre rigoureusement cette structure de fichiers :
- `SKILL.md` (**Requis**) : Le cœur de la compétence avec les instructions et métadonnées.
- `scripts/` (Facultatif) : Dossier contenant les scripts utilitaires (Python, Node.js, Shell, etc.).
- `examples/` (Facultatif) : Exemples de code de référence ou d'implémentations passées.
- `resources/` (Facultatif) : Modèles (templates), fichiers de configuration ou documentation brute.

### Étapes de création d'une nouvelle compétence :

1. **Phase de Conception** :
   - Identifiez le nom de la compétence (minuscules, tirets à la place des espaces).
   - Définissez son objectif unique (focus unique).
   - Déclarez-la comme globale (`~/.gemini/antigravity/skills/`) ou locale au projet (`.agent/skills/`).

2. **Rédaction du fichier SKILL.md** :
   Le fichier doit obligatoirement commencer par le bloc YAML frontmatter :
   ```yaml
   ---
   name: mon-nom-de-competence
   description: Une explication concise à la 3ème personne décrivant le but exact de la compétence.
   ---
   ```
   Ensuite, structurez le Markdown avec les sections suivantes :
   - `# [Titre de la compétence]` : Un titre clair et engageant.
   - `## Quand utiliser cette compétence` : Décrivez les scénarios précis où l'agent doit l'activer.
   - `## Comment l'utiliser` : Instructions étape par étape, commandes à exécuter, et conventions à suivre.
   - `## Bonnes pratiques et Règles` : Contraintes spécifiques à cette compétence (ex: ne jamais utiliser tel outil, toujours vérifier telle condition).

3. **Intégration technique** :
   - Si des scripts sont nécessaires, placez-les dans `scripts/`.
   - Fournissez toujours une option `--help` pour chaque script pour faciliter l'usage par l'agent.
   - Ajoutez des exemples concrets dans `examples/` pour guider l'agent par l'exemple (Few-Shot prompting).

## Règles d'or du Créateur de compétences
- **Tout en Français** : Les compétences générées par cet outil doivent être intégralement rédigées en langue française (instructions, métadonnées, exemples).
- **Style Direct** : Utilisez la 2ème personne du pluriel ou l'impératif pour les instructions ("Créez...", "Vérifiez...").
- **Exhaustivité** : Ne laissez aucun fragment de code incomplet ; fournissez toujours une solution prête à l'emploi.
- **Vibe Coding** : Le ton doit être professionnel, encourageant et tourné vers l'action ("proactif").
