---
name: nextjs-best-practices
description: "Principes de l'App Router Next.js. Composants Serveur, récupération de données, modèles de routage."
risk: unknown
source: community
date_added: "2026-04-10"
---

# Next.js Best Practices

> Principes pour le développement avec l'App Router Next.js.

---

## 1. Composants Serveur vs Client

### Arbre de décision

```
Est-ce qu'il a besoin de...?
│
├── useState, useEffect, gestionnaires d'événements
│   └── Composant Client ('use client')
│
├── Récupération de données directe, pas d'interactivité
│   └── Composant Serveur (par défaut)
│
└── Les deux ? 
    └── Division : Parent Serveur + Enfant Client
```

### Par défaut

| Type | Utilisation |
|------|-----|
| **Serveur** | Récupération de données, mise en page, contenu statique |
| **Client** | Formulaires, boutons, UI interactive |

---

## 2. Modèles de récupération de données

### Stratégie de Fetch

| Modèle | Utilisation |
|---------|-----|
| **Défaut** | Statique (mis en cache au build) |
| **Revalidate** | ISR (rafraîchissement basé sur le temps) |
| **No-store** | Dynamique (à chaque requête) |

### Flux de données

| Source | Modèle |
|--------|---------|
| Base de données | Fetch dans un Composant Serveur |
| API | fetch avec mise en cache |
| Entrée utilisateur | État Client + action serveur |

---

## 3. Principes de Routage

### Conventions de fichiers

| Fichier | Rôle |
|------|---------|
| `page.tsx` | UI de la route |
| `layout.tsx` | Mise en page partagée |
| `loading.tsx` | État de chargement |
| `error.tsx` | Frontière d'erreur |
| `not-found.tsx` | Page 404 |

### Organisation des routes

| Modèle | Utilisation |
|---------|-----|
| Groupes de routes `(nom)` | Organiser sans changer l'URL |
| Routes parallèles `@slot` | Plusieurs pages au même niveau |
| Interception de routes `(.)` | Overlays de type modale |

---

## 4. Routes API

### Gestionnaires de routes (Route Handlers)

| Méthode | Utilisation |
|--------|-----|
| GET | Lire des données |
| POST | Créer des données |
| PUT/PATCH | Mettre à jour des données |
| DELETE | Supprimer des données |

### Bonnes pratiques

- Valider les entrées avec Zod
- Retourner les codes de statut appropriés
- Gérer les erreurs avec élégance
- Utiliser le runtime Edge quand c'est possible

---

## 5. Principes de Performance

### Optimisation des images

- Utiliser le composant next/image
- Définir `priority` pour le contenu au-dessus de la ligne de flottaison
- Fournir un placeholder de flou (blur)
- Utiliser des tailles responsives

### Optimisation du bundle

- Imports dynamiques pour les composants lourds
- Code splitting basé sur les routes (automatique)
- Analyser avec un outil d'analyse de bundle

---

## 6. Métadonnées

### Statique vs Dynamique

| Type | Utilisation |
|------|-----|
| Export statique | Métadonnées fixes |
| generateMetadata | Dynamique par route |

### Balises essentielles

- titre (50-60 caractères)
- description (150-160 caractères)
- Images Open Graph
- URL Canonique

---

## 7. Stratégie de mise en cache

### Couches de cache

| Couche | Contrôle |
|-------|---------|
| Requête | options de fetch |
| Données | revalidate/tags |
| Route complète | configuration de la route |

### Revalidation

| Méthode | Utilisation |
|--------|-----|
| Basée sur le temps | `revalidate: 60` |
| À la demande | `revalidatePath/Tag` |
| Pas de cache | `no-store` |

---

## 8. Actions Serveur (Server Actions)

### Cas d'utilisation

- Soumissions de formulaires
- Mutations de données
- Déclencheurs de revalidation

### Bonnes pratiques

- Marquer avec 'use server'
- Valider toutes les entrées
- Retourner des réponses typées
- Gérer les erreurs

---

## 9. Anti-Patterns

| ❌ À éviter | ✅ À faire |
|----------|-------|
| 'use client' partout | Serveur par défaut |
| Fetch dans des composants clients | Fetch dans le serveur |
| Ignorer les états de chargement | Utiliser loading.tsx |
| Ignorer les frontières d'erreur | Utiliser error.tsx |
| Gros bundles clients | Imports dynamiques |

---

## 10. Structure du projet

```
app/
├── (marketing)/     # Groupe de routes
│   └── page.tsx
├── (dashboard)/
│   ├── layout.tsx   # Mise en page Dashboard
│   └── page.tsx
├── api/
│   └── [resource]/
│       └── route.ts
└── components/
    └── ui/
```

---

> **Rappel :** Les Composants Serveur sont le standard par défaut. Commencez par là, n'ajoutez du client que si nécessaire.
