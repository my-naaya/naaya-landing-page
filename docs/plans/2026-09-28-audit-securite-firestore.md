# Rapport d'Audit de Sécurité Firestore (Red Team) — naaya

**Date :** 28 septembre 2026  
**Auditeur :** Antigravity Security Auditor (Compétence `firebase-security-rules-auditor`)  
**Cible :** `firestore.rules` (v4 Naaya E-Commerce)  
**Score de Sécurité Initial :** 2.5 / 5 (Failles modérées à majeures identifiées)

---

## 1. Synthèse Exécutive

L'architecture actuelle applique de bons principes fondamentaux :
- Moindre privilège par défaut (`match /{document=**} { allow read, write: if false; }`).
- Collections sensibles verrouillées (`salon_feedback_2026`, `leads_salon`, `contest_entries`, `storyInvitations`, `registrations`, `b2b_leads`...).
- Custom Claim Firebase Auth pour l'accès administrateur (`request.auth.token.admin == true`).

Cependant, plusieurs vulnérabilités et incohérences critiques ont été détectées sur les collections accessibles en écriture par les utilisateurs authentifiés (`parents`, sous-collections `children`, `shipping_addresses`, et `orders`).

---

## 2. Matrice d'Évaluation (6 Critères d'Audit)

| # | Critère d'Audit | Statut | Sévérité | Description de l'anomalie |
| :---: | :--- | :---: | :---: | :--- |
| **1** | **The Update Bypass** (Contournement en mise à jour) | ❌ Vulnérable | **Majeure** | `parents/{parentId}` valide `hasOnly` en `create`, mais **pas en `update`**. Un utilisateur peut injecter des champs non sollicités ou polluer son document avec des données arbitraires. |
| **2** | **Authority Source & Écritures superflues** | ❌ Vulnérable | **Majeure** | `orders/{orderId}` autorise la création directe de commandes depuis le navigateur (`allow create`), alors que tout le flux e-commerce passe par Stripe et le Webhook serveur (Admin SDK). Un utilisateur pourrait forger une commande fictive. |
| **3** | **Cohérence du modèle `boxSync`** | ❌ Bloquant | **Majeure** | Le nouveau système de synchronisation de la boîte physique (`boxSync`) écrit dans `parents/{parentId}` via le client. Or, `create` ne liste pas `boxSync` dans son `hasOnly([...])`, risquant de bloquer les nouveaux comptes (`permission-denied`). |
| **4** | **Sous-collections non filtrées** | ⚠️ Faible | **Modérée** | `children` et `shipping_addresses` ont `allow read, write: if request.auth.uid == parentId;` sans aucune vérification de clés autorisées, ni de types. |
| **5** | **Storage Abuse & DoS (Épuisement des quotas)** | ⚠️ Manquant | **Modérée** | Aucune règle n'impose de taille maximale sur les chaînes (`.size() <= 100`). Un attaquant pourrait saturer le document avec des chaînes de 1 Mo. |
| **6** | **Type Safety (Contrôle des types)** | ⚠️ Partiel | **Mineure** | Absence de vérification `is string`, `is bool`, `is int` sur plusieurs champs de profil et de boîte. |

---

## 3. Plan de Remédiation Précis

### A. Supprimer l'écriture client sur `orders` et `orderItems`
- Les commandes et leurs articles sont générés exclusivement par le Webhook Stripe via le SDK Admin (`functions/index.js:534`).
- Règle cible :
  ```rules
  match /orders/{orderId} {
    allow read: if request.auth != null && (resource.data.parentId == request.auth.uid || resource.data.customer_id == request.auth.uid);
    allow write: if false; // Création et modification exclusivement via Stripe Webhook (Admin SDK)

    match /orderItems/{itemId} {
      allow read: if request.auth != null 
                  && get(/databases/$(database)/documents/orders/{orderId}).data.parentId == request.auth.uid;
      allow write: if false;
    }
  }
  ```

### B. Sécuriser `parents/{parentId}` et intégrer `boxSync`
- Harmoniser `create` et `update` pour n'autoriser que les clés légitimes :
  `['firstName', 'lastName', 'email', 'stripeCustomerId', 'newsletter', 'notifications', 'authProvider', 'createdAt', 'boxSync']`.
- Protéger `stripeCustomerId` et `createdAt` contre toute modification cliente en `update`.
- Valider la structure de `boxSync` :
  - `boxName is string` et longueur <= 50.
  - `batteryLevel is int` (0 à 100).
  - `storageLimit is int` (> 0).
  - `syncedStoryIds is list`.

### C. Sécuriser les sous-collections `children` et `shipping_addresses`
- Valider les clés et longueurs maximales pour préserver la conformité RGPD et la qualité de la base.

### D. Fonctions utilitaires réutilisables (Helpers)
- Créer des fonctions claires :
  - `isAuthenticated()`
  - `isOwner(userId)`
  - `isAdmin()`
  - `isValidString(val, minLen, maxLen)`
