---
name: planification
description: Guide l'agent pour écrire des plans d'implémentation complets et détaillés avant de commencer à coder, en divisant le travail en petites tâches gérables.
---

# Planification (Writing Plans)

Cette compétence permet de rédiger des plans d'implémentation complets en supposant que le développeur ou l'agent qui exécutera le plan n'a aucun contexte préalable sur le projet (ou une mémoire à court terme). Elle formalise les actions nécessaires (création de fichiers, écriture de tests, de code) sous forme de petites tâches de la taille d'une bouchée (bite-sized tasks).

## Quand utiliser cette compétence
Utilisez cette compétence chaque fois que :
- Vous avez terminé une session de `brainstorming` et qu'une conception architecturale globale a été approuvée.
- Vous disposez de spécifications claires pour une tâche ou une fonctionnalité à plusieurs étapes, mais que le code n'a pas encore débuté.

## Comment l'utiliser
Annoncez dès le début : *"J'utilise la compétence de planification pour créer le plan d'implémentation."*

**Format du document de plan :**
Chaque plan DOIT commencer par cet en-tête et être sauvegardé dans un fichier au format Markdown : `docs/plans/YYYY-MM-DD-<nom-de-fonctionnalite>.md` :

```markdown
# Plan d'implémentation : [Nom de la fonctionnalité]

**Objectif :** [Une phrase décrivant ce qui est construit]

**Architecture :** [2-3 phrases sur l'approche]

**Stack Technique :** [Technologies / Bibliothèques clés utilisées]

---
```

**Structure des tâches (Bite-Sized) :**
Chaque étape doit correspondre à une action atomique et très courte (2 à 5 minutes : créer le test, voir qu'il échoue, écrire le code minimal, faire passer le test, commiter).

```markdown
### Tâche N : [Nom du composant ou de la fonctionnalité]

**Fichiers concernés :**
- Créer : `chemin/exact/vers/fichier.extension`
- Modifier : `chemin/exact/vers/existant.extension:123-145`
- Tester : `tests/chemin/exact/vers/test.extension`

**Étape 1 : Écrire le test qui échoue**
(Insérez le code complet du test)

**Étape 2 : Lancer le test pour vérifier l'échec**
Exécuter : `commande de test`
Attendu : ÉCHEC (Ex: "fonction non définie")

**Étape 3 : Écrire l'implémentation minimale**
(Insérez le code complet d'implémentation minimaliste nécessaire pour valider le test)

**Étape 4 : Lancer le test pour vérifier le succès**
Exécuter : `commande de test`
Attendu : SUCCÈS

**Étape 5 : Effectuer le Commit**
(Commandes exactes pour `git add` et `git commit` avec le message)
```

## Bonnes pratiques et Règles
- **Précision absolue** : Fournissez toujours les chemins de fichiers exacts au lieu d'indications vagues. Les commandes de terminal doivent être exactes avec les résultats attendus spécifiés.
- **Code complet dans le plan** : N'écrivez jamais "ajouter la logique de validation" sans fournir le code ; écrivez l'implémentation complète pour qu'elle puisse être exécutée aveuglément.
- **Principes de développement** : Appliquez les méthodologies DRY (Don't Repeat Yourself), YAGNI (You Aren't Gonna Need It), TDD (Test-Driven Development) et réalisez des commits ultra-fréquents.
- **Passation et Exécution** : Une fois le plan rédigé au complet et sauvegardé sur disque, proposez à l'utilisateur de procéder à l'exécution de la première tâche du plan, de manière séquentielle.
