# Plan de Navigation - Naaya

Ce document cartographie l'ensemble des vues utilisateur du projet `naaya-landing-page-v2` au 12 Février 2026.

## 1. Vue d'ensemble

Le site est constitué d'une **Landing Page unique** (One-page) pour la présentation commerciale, complétée par des **pages légales** statiques.

## 2. Inventaire des Pages

| Nom de la Page | Chemin (URL) | État Visuel | Menu Principal ? | Menu Pied de Page ? |
| :--- | :--- | :--- | :---: | :---: |
| **Accueil** | `/` | ✅ **Fonctionnelle** (Complète) | OUI | NON |
| **Boutique** | `/boutique` | ✅ **Fonctionnelle** (Nouveau) | OUI | OUI |
| **Produit Naaya** | `/produits/naaya` | ✅ **Fonctionnelle** (Nouveau) | NON | OUI |
| **Conditions Générales** | `/conditions-generales-utilisation` | ✅ **Fonctionnelle** (Texte statique) | NON | OUI |
| **Politique de Confidentialité** | `/politique-de-confidentialite` | ✅ **Fonctionnelle** (Texte statique) | NON | OUI |
| **Mentions Légales** | `/mentions-legales` | ✅ **Fonctionnelle** (Texte statique) | NON | OUI |
| **Gestion des Cookies** | `/gestion-des-cookies` | ✅ **Fonctionnelle** (Texte statique) | NON | OUI |

## 3. Détails des Sections (Page d'Accueil)

La page d'accueil est une "One-page" composée de plusieurs sections accessibles au scroll.

| Section | Identifiant (Anchor) | Contenu |
| :--- | :--- | :--- |
| **Haut de page** | `top` | Hero header, proposition de valeur. |
| **Partenaires** | N/A | Logos de confiance/presse. |
| **Pourquoi Naaya** | N/A | Arguments clés (Sans écran, diversité...). |
| **Démonstration** | N/A | Module interactif "Atelier des Rêves" (IA). |
| **Comment ça marche** | N/A | Explication du fonctionnement de la conteuse. |
| **Fondateur** | N/A | Message de Christopher. |
| **Réassurance** | N/A | Éléments de confiance (Made in France, etc.). |
| **Newsletter** | `#newsletter` | Formulaire d'inscription (Lié au bouton "Pré-commander"). |

## 4. Observations

- **Cohérence** : Toutes les pages légales utilisent un layout dédié (`LegalLayout`) pour une présentation uniforme.
- **Navigation** : Le bouton "Pré-commander" du menu principal redirige vers l'ancre `#newsletter` en bas de la page d'accueil.
- **Manquants** : Il n'y a pas de page "404" personnalisée détectée (utilise celle par défaut de Next.js).
