---
name: brainstorming
description: Guide l'agent pour explorer les intentions de l'utilisateur, les exigences et la conception avant toute implémentation technique ou création de code.
---

# Brainstorming et Conception Initiale

Cette compétence permet de transformer des idées en conceptions et spécifications complètes grâce à un dialogue collaboratif naturel. Elle doit impérativement être utilisée avant tout travail créatif (création de fonctionnalités, construction de composants, ajout de logique).

## Quand utiliser cette compétence
Utilisez cette compétence chaque fois que :
- L'utilisateur propose une nouvelle idée de fonctionnalité, d'interface ou de modification de comportement.
- Vous vous apprêtez à générer du code pour une tâche qui n'a pas encore de spécifications claires.
- Un projet semble "trop simple", car c'est souvent là que les hypothèses non vérifiées causent le plus de travail inutile.

## Comment l'utiliser
Vous devez suivre cette liste de contrôle dans l'ordre pour mener à bien le brainstorming :

1. **Explorez le contexte du projet** : Vérifiez les fichiers, la documentation et les commits récents.
2. **Posez des questions de clarification** : Une à la fois, pour comprendre l'objectif, les contraintes et les critères de réussite. 
   - Privilégiez les questions à choix multiples lorsque c'est possible.
   - Si un sujet nécessite plus d'exploration, divisez-le en plusieurs questions.
3. **Proposez 2 à 3 approches** : Présentez les options de manière conversationnelle avec les avantages et inconvénients, en donnant votre recommandation.
4. **Présentez la conception (Design)** : Une fois que vous avez compris ce qu'il faut construire, présentez la conception.
   - Adaptez chaque section à sa complexité (quelques phrases si simple, plus long si nuancé).
   - Demandez l'approbation de l'utilisateur après.
   - Couvrez : l'architecture, les composants, le flux de données, la gestion des erreurs, les tests.
5. **Rédigez le document de conception** : Enregistrez le design validé dans `docs/plans/YYYY-MM-DD-<sujet>-design.md` et commitez-le (si applicable).
6. **Passez à l'implémentation** : Invoquez la compétence `planification` pour créer un plan d'implémentation détaillé.

## Bonnes pratiques et Règles
- **Règle absolue (HARD-GATE)** : N'invoquez aucune compétence d'implémentation, n'écrivez aucun code, ne générez aucun projet tant que vous n'avez pas présenté une conception et que l'utilisateur ne l'a pas approuvée.
- **Une question à la fois** : Ne submergez pas l'utilisateur avec de multiples questions.
- **Soyez impitoyable avec le superflus (YAGNI)** : Supprimez les fonctionnalités limitées ou inutiles (You Aren't Gonna Need It).
- **Validation incrémentale** : Obtenez l'approbation avant de passer à l'étape suivante.
- **Rien d'autre que la planification** : Le seul processus logique après l'approbation du design est d'invoquer la compétence `planification`.
