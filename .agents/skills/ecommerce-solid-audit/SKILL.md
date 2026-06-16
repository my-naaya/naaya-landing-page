---
name: ecommerce-solid-audit
description: Permet d'auditer de bout en bout un site e-commerce Next.js / Firebase afin d'identifier les failles techniques, UX, base de données et de sécurité, de proposer un début de solution immédiat et de recommander le skill approprié pour la résolution complète.
---

# Audit E-Commerce Solide (ecommerce-solid-audit)

Cette compétence guide l'agent dans l'analyse critique d'une boutique en ligne (type Shopify, mais sur-mesure) pour identifier les bugs, failles de sécurité, optimisations de conversion (CRO) et faiblesses techniques. Pour chaque problème détecté, elle fournit un diagnostic, un début de solution immédiat et redirige vers la bonne compétence spécialisée du projet.

---

## 1. Quand utiliser cette compétence

- Avant un déploiement majeur en production pour s'assurer que le tunnel d'achat est robuste.
- Lors de l'évaluation globale des performances mobiles, de la conformité SEO et de l'accessibilité.
- Pour exécuter le script automatisé de détection des failles sur le code source.
- Pour diagnostiquer des problèmes de cohérence de données dans Firestore ou des anomalies dans les webhooks de paiement (Stripe/PayPal).
- À la demande explicite de l'utilisateur d'auditer une page ou un composant spécifique.

---

## 2. Détection automatisée des failles

Le projet est équipé d'un script d'analyse statique capable de détecter instantanément les erreurs de design, de sécurité et d'optimisation.

**Commande pour lancer l'audit automatique :**
```bash
./.agents/skills/ecommerce-solid-audit/scripts/audit_rules.py
```

Ce script vérifie l'alignement mobile, les boutons CTAs sans retour à la ligne (`whitespace-nowrap`), les écritures directes Firestore côté client (interdites), et les images prioritaires LCP.

---

## 3. Processus d'Audit en 3 Étapes

```
[Étape 1: Inspection & Détection] ➔ [Étape 2: Début de Solution] ➔ [Étape 3: Recommandation du Skill Dédié]
```

1. **Inspection & Détection :** Rechercher les fichiers et comportements à évaluer (selon la grille ci-dessous).
2. **Formuler le début de solution :** Proposer un correctif conceptuel ou un squelette de code pour démarrer la résolution.
3. **Associer le Skill de résolution :** Indiquer à l'utilisateur le nom exact du skill à activer pour finaliser le travail de manière rigoureuse.

---

## 3. Grille d'Audit, Diagnostic et Actions de Résolution

### A. Mobile-First & Expérience Utilisateur (UI/UX)
*Standard visé : Rendu premium et fluide sur tous les smartphones, sans débordement de texte ou de bouton.*

| Symptôme / Faille détectée | Début de solution (Immediate Fix Start) | Skill à activer pour corriger |
| :--- | :--- | :--- |
| **Bouton/CTA qui passe sur 2 lignes ou déborde** sur mobile. | Ajouter `whitespace-nowrap` sur l'élément et remplacer la taille de texte fixe par un `clamp()` adaptatif (ex: `text-[clamp(0.875rem,3vw,1.125rem)]`). | `mobile-design` ou `frontend-design` |
| **Textes centrés sur mobile** (contre-indiqué pour la lisibilité sur petit écran). | Remplacer la classe Tailwind `text-center` par `text-left md:text-center`. | `mobile-design` |
| **Zones de clic tactiles trop petites** (cibles < 44px de hauteur/largeur). | Ajouter du padding interne (`p-3` ou `py-2 px-4`) ou définir une hauteur minimale `min-h-[44px]` sur l'élément interactif. | `frontend-design` |
| **Images "above the fold" (LCP) non optimisées** ou lentes à charger. | Ajouter l'attribut `priority` sur la balise `<Image>` de Next.js et configurer les dimensions `width`/`height` ou un placeholder flou. | `performance-profiling` |

---

### B. Tunnel de Commande & Paiement (Checkout & Stripe)
*Standard visé : Transaction sécurisée, aucun double paiement possible, suivi propre de l'état de commande.*

| Symptôme / Faille détectée | Début de solution (Immediate Fix Start) | Skill à activer pour corriger |
| :--- | :--- | :--- |
| **Risque de double-soumission** du formulaire de paiement. | Mettre en place un état de chargement (`isProcessing`) et désactiver le bouton de paiement. Couvrir l'écran d'un composant de chargement global (`LoadingOverlay`). | `stripe-integration` ou `form-cro` |
| **Pas de validation par webhook** ou mise à jour instable en base après paiement. | Utiliser le webhook Stripe (`/api/webhook`) avec signature de sécurité pour valider la commande de manière asynchrone côté serveur à la réception de l'événement `checkout.session.completed` ou `payment_intent.succeeded`. | `stripe-integration` |
| **Manque de conformité PCI DSS** (ex: stockage de numéros de carte de crédit en base ou transmission en clair). | Supprimer tout stockage de données de carte bancaire. Confier 100% de la saisie à Stripe Elements / PaymentElement. | `pci-compliance` |

---

### C. Architecture Base de données (Firestore & Modèles)
*Standard visé : Intégrité des prix, isolation stricte des utilisateurs, lecture/écriture performantes.*

| Symptôme / Faille détectée | Début de solution (Immediate Fix Start) | Skill à activer pour corriger |
| :--- | :--- | :--- |
| **Calcul des prix et des remises côté client** (facilement falsifiable). | Le panier côté client ne contient que des ID de produits et des quantités. Tous les prix, sous-totaux et remises doivent être recalculés côté serveur (Server Actions) depuis les données réelles de Firestore. | `database-design` ou `senior-fullstack` |
| **Écritures directes dans Firestore depuis le client** sans passer par un serveur sécurisé. | Rendre la base de données Firestore accessible en écriture uniquement via des Server Actions de confiance utilisant `firebase-admin` (SDK Server). Verrouiller les règles Firestore (`allow write: if false`). | `firebase-firestore-standard` ou `firebase-security-rules-auditor` |
| **Données utilisateurs mélangées ou fuite de données**. | Séparer la collection `users` en une architecture propre (comme la collection sécurisée `customers` basée sur l'UID Firebase). Assurer un accès réservé aux données propres de l'utilisateur. | `database-design` |

---

### D. Formulaires & Acquisition (Form CRO & Sécurité)
*Standard visé : Protection contre le spam, validation claire des champs, messages d'erreurs lisibles.*

| Symptôme / Faille détectée | Début de solution (Immediate Fix Start) | Skill à activer pour corriger |
| :--- | :--- | :--- |
| **Spam de formulaires** de contact ou d'inscription. | Intégrer un système de validation de token reCAPTCHA v3 côté serveur à la soumission du formulaire. | `form-cro` ou `frontend-security-coder` |
| **Champs de formulaire mal formatés** (ex: numéros de téléphone mal configurés). | Implémenter une fonction de normalisation côté client et serveur (ex: `normalizePhoneNumber`) pour stocker les données dans un format standard (E.164). | `form-cro` |
| **Erreurs de formulaires muettes ou confuses**. | Utiliser des bibliothèques de validation de schéma comme `zod` pour retourner des messages d'erreur ciblés et conviviaux sous chaque champ en rouge. | `react-patterns` |

---

### E. SEO, Internationalisation & Performance
*Standard visé : Excellents scores Core Web Vitals, détection automatique de la langue, métadonnées complètes.*

| Symptôme / Faille détectée | Début de solution (Immediate Fix Start) | Skill à activer pour corriger |
| :--- | :--- | :--- |
| **Chaînes de texte codées en dur** (sans support multilingue). | Extraire les textes dans les fichiers de traduction locaux (ex: `fr.json`, `en.json`) et utiliser les hooks d'i18n comme `useTranslation` de Next-intl. | `i18n-localization` |
| **Absence de métadonnées SEO dynamiques** par page. | Implémenter la fonction `generateMetadata` sur les routes dynamiques et ajouter les balises de graphe social (OpenGraph, Twitter Cards). | `seo-audit` ou `seo-ecommerce` |
| **Plusieurs balises `<h1>`** sur la même page (mauvaise pratique SEO). | Nettoyer la structure HTML pour conserver un unique `<h1>` par page, et styliser les autres titres importants avec des classes d'apparence adaptées (ex: `h2` stylisé en texte plus grand). | `seo-fundamentals` |

---

## 4. Format du Rapport d'Audit Attendu

Lorsque vous effectuez un audit en utilisant cette compétence, présentez les résultats à l'utilisateur sous la forme suivante :

```markdown
### 🔍 Rapport d'Audit E-Commerce - [Nom de la Section ou Page]

#### 1. Faille / Erreur Détectée : [Nom court de la faille]
- **Fichier concerné :** [nom_du_fichier.tsx](file:///chemin/absolu/vers/le/fichier.tsx#L45)
- **Diagnostic :** [Explication simple du problème]
- **Début de solution proposé :**
  ```typescript
  // Exemple de squelette ou modification à appliquer
  ```
- **Skill recommandé pour la correction :** `@nom-du-skill` (ex: `@mobile-design`)
```

---

## 5. Tests de bout en bout (E2E) réels avec Playwright

Un site e-commerce solide ne doit avoir aucune rupture dans son entonnoir de commande. Pour tester le parcours de manière réaliste :

1. Lancer les tests E2E avec la commande :
   ```bash
   python .agent/skills/webapp-testing/scripts/playwright_runner.py
   ```
2. Scénarios critiques à valider automatiquement :
   - Ajout au panier depuis la fiche produit $\rightarrow$ persistance dans le panier lors de la navigation.
   - Soumission du formulaire de checkout avec succès $\rightarrow$ chargement de Stripe Elements.
   - Réception et traitement correct du webhook de succès de paiement en environnement local ou staging.

*En cas d'erreur de parcours, activer la compétence de résolution :* `webapp-testing` ou `testing-patterns`.

---

## 6. Comparatif de solidité : Shopify vs Boutique Custom

Pour que la boutique Nuellia égale les standards de conversion de Shopify, l'audit doit valider la présence de ces blocs stratégiques sur chaque fiche produit :

| Standard Shopify | Implémentation Custom attendue | Début de solution / Action | Skill recommandé |
| :--- | :--- | :--- | :--- |
| **Panier persistant multi-onglets** | Synchronisation automatique du panier. | Écouter l'événement `storage` de l'API Browser pour mettre à jour l'état du panier (`CartContext`) en temps réel sur tous les onglets ouverts. | `react-patterns` |
| **Section de réassurance dynamique** | Éléments sous le CTA d'ajout au panier. | Créer un composant `<ReassuranceBadges>` (badges SVG d'expédition 24/48h, paiement sécurisé SSL, garantie satisfait) directement sous le bouton de commande. | `frontend-design` |
| **Cross-selling & Produits suggérés** | Algorithme de produits complémentaires. | Récupérer dans Firestore des produits de la même collection à exclure du panier actuel et les afficher dans un carrousel `<ProductSuggestions>`. | `seo-ecommerce` ou `marketing-ideas` |
| **Preuve Sociale (Avis clients)** | Module d'avis structuré sans ralentissement. | Charger les avis de manière différée (lazy-loading) pour ne pas impacter le LCP, et intégrer des balises de données structurées JSON-LD (Schema.org `Product` et `AggregateRating`). | `seo-ecommerce` ou `marketing-psychology` |

---

## 7. Audit Sécurité : PCI-DSS & Firebase App Check

Assurer la confiance maximale des clientes et la protection contre la fraude :

1. **Vérification Firebase App Check :**
   - *Diagnostic :* Les requêtes API ne doivent pas pouvoir être forgées en dehors de l'application cliente officielle.
   - *Début de solution :* Activer App Check dans `src/lib/firebase.ts` en utilisant le fournisseur de clés approprié (reCAPTCHA Enterprise ou Play Integrity).
   - *Skill recommandé :* `firebase-basics` ou `api-security-best-practices`.

2. **Isolation & PCI-DSS (Stripe) :**
   - *Diagnostic :* Aucun jeton de carte bancaire ne doit toucher le serveur ou la base de données.
   - *Début de solution :* Configurer des scripts de détection de fuite de données et interdire l'utilisation d'inputs textes ordinaires pour les informations sensibles de paiement.
   - *Skill recommandé :* `pci-compliance` ou `backend-security-coder`.

