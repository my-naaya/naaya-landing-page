# Audit Firestore - Projet Naaya E-Commerce

## 1. Résumé exécutif

L'audit de la configuration Firestore met en évidence une base de données fonctionnelle mais qui souffre d'importantes failles de sécurité, liées à une mauvaise compréhension de la frontière entre "protection de l'interface utilisateur" et "protection de la base de données".

**Le point critique principal :** Les collections sensibles comme `orders`, `customers` et `inventory` sont configurées avec `allow read: if true;` sous prétexte que la page d'administration (`/naaya-admin-control`) est protégée par un mot de passe. C'est une faille majeure : n'importe quel visiteur peut ouvrir la console de son navigateur et télécharger l'intégralité des commandes et de la base clients via le SDK Firebase.

De plus, certaines collections (`guest_orders`) sont utilisées dans les Cloud Functions mais omises dans les règles (ce qui est fonctionnel car l'Admin SDK contourne les règles, mais représente une mauvaise pratique documentaire). À l'inverse, des collections comme `produits` ou la sous-collection `shipping_addresses` figurent dans les règles mais ne sont pas utilisées dans le code.

---

## 2. Inventaire des collections

Voici la liste des collections extraites de `firestore.rules` et de l'architecture du code :

| Nom de la Collection | Description | Règles d'accès (publiques) |
| :--- | :--- | :--- |
| `users` | Profils des clients authentifiés | Lecture/Écriture : Restreint au propriétaire (`uid`). Modification sécurisée (champs premium protégés). |
| ↳ `shipping_addresses` | Adresses de livraison (sous-coll.) | Lecture/Écriture : Restreint au propriétaire. |
| `orders` | Commandes des clients | Lecture : **Publique (`true`)**. Création : Restreinte au propriétaire avec validation de champs. |
| `guest_orders` | Commandes des invités (sans compte) | *Absente des règles* (Gérée uniquement via Admin SDK) |
| `customers` | Base globale des clients | Lecture : **Publique (`true`)**. Écriture : Interdite (`false`). |
| `inventory` | Stock des produits | Lecture : **Publique (`true`)**. Écriture : Interdite (`false`). |
| `products` | Catalogue principal des produits | Lecture : Publique (`true`). Écriture : Interdite (`false`). |
| `produits` | Catalogue (Ancien nom ?) | Lecture : Publique (`true`). Écriture : Interdite (`false`). |
| `audios` | Histoires audio disponibles | Lecture : Publique (`true`). Écriture : Interdite (`false`). |
| `registrations` | Inscriptions Newsletter | Lecture/Écriture : Interdites (`false`). (Gérée via Admin SDK) |
| `audio_generations` | Statistiques de génération IA | Lecture/Création : Publique (`true`). |
| `gift_generations` | Cadeaux personnalisés | Lecture : **Publique (`true`)**. Écriture : Interdite (`false`). |
| `Home_stories` | Atelier des Rêves (Histoires) | Lecture/Création : Publique (`true`). |
| `salon_feedback_2026`| Avis et retours du salon | Création : Publique (`true`). Lecture/Écriture : Interdites (`false`). |

---

## 3. Tableau de correspondance Code ↔ Firestore

| Nom de la collection | Référencée dans le code | Présente dans les règles | Champs utilisés dans le code | Anomalies détectées |
| :--- | :---: | :---: | :--- | :--- |
| **`users`** | ✅ Oui | ✅ Oui | `uid`, `email`, `firstName`, `lastName`, `newsletter`, `authProvider`, `isPremium`, `stripeCustomerId`, `premiumSince`, `brevoSynced`, `brevoSyncedAt`, `createdAt`, `updatedAt`, `photo`, `notifications` | - |
| ↳ **`shipping_addresses`** | ❌ Non | ✅ Oui | *Aucun (non utilisé)* | Collection fantôme dans le code actuel. |
| **`orders`** | ✅ Oui | ✅ Oui | `id`, `customer_id`, `items` (tableau de `{product_id, type, theme, price, quantity}`), `total_amount`, `amount`, `status`, `created_at`, `createdAt` | **Faille critique** : Lecture publique. Mixité de nommage (`created_at` vs `createdAt`, `amount` vs `total_amount`). |
| **`guest_orders`** | ✅ Oui (Backend) | ❌ Non | `email`, `stripeCustomerId`, `stripeSessionId`, `amount`, `currency`, `status`, `createdAt` | Absente des règles de sécurité. |
| **`customers`** | ✅ Oui (Admin) | ✅ Oui | Interrogée globalement sans filtre. | **Faille critique** : Lecture publique. |
| **`inventory`** | ✅ Oui (Admin) | ✅ Oui | Interrogée globalement avec tri sur `type`. | **Fuite de données** : Lecture publique. |
| **`products`** | ✅ Oui | ✅ Oui | `id`, `slug` | - |
| **`produits`** | ❌ Non | ✅ Oui | *Aucun (non utilisé)* | Définie dans les règles mais inutilisée. |
| **`audios`** | ✅ Oui | ✅ Oui | `id`, `titre`, `title`, `univers`, `date_creation`, `slug` | Incohérence de champs (`titre` ou `title`). |
| **`registrations`** | ✅ Oui (Backend) | ✅ Oui | `email`, `firstName`, `lastName`, `status`, `subscribedAt`, `source` | - |
| **`audio_generations`** | ✅ Oui (Stats) | ✅ Oui | `createdAt`, `theme`, `convertedToSale` | Création publique potentiellement spammable. |
| **`gift_generations`** | ✅ Oui (API) | ✅ Oui | Générée par Cloud Function. | **Fuite de données** : Lecture publique. |
| **`Home_stories`** | ✅ Oui | ✅ Oui | Génération de contenu IA. | Création publique : risque de spam. |
| **`salon_feedback_2026`**| ✅ Oui | ✅ Oui | `01_prenom`, `02_email`, `03_concept`, `04_achat`, `05_commentaire`, `createdAt` | - |

---


## 4. Analyse des appels Firestore dans le code (Fichiers et lignes)

Voici la liste exhaustive des fichiers et des lignes exactes où des appels à Firestore ont été détectés, classés par collection :

*   **`Home_stories`** :
    *   `src/app/(admin)/naaya-admin-control/StoryFactory.tsx` (lignes 27, 28, 29) : `query`, `orderBy`
    *   `src/services/storyGenerator.ts` (ligne 37) : `addDoc`
*   **`audio_generations`** :
    *   `src/lib/firebase/admin-stats.ts` (lignes 59, 91) : `collection`, `addDoc`
*   **`audios`** :
    *   `scripts/seed-client.mjs` (ligne 88) : `setDoc`
    *   `scripts/seed-french-audios.js` (lignes 13, 90) : `db.collection`, `set`
    *   `src/app/(admin)/naaya-admin-control/InventoryTab.tsx` (ligne 19) : `getDocs`
    *   `src/app/(dashboard)/audios/AudioContent.tsx` (lignes 121, 131) : `doc`, `getDocs`
    *   `src/components/dashboard/StoriesGrid.tsx` (ligne 111) : `doc`
*   **`customers`** :
    *   `src/app/(admin)/naaya-admin-control/CustomersTab.tsx` (ligne 21) : `query`, `collection`
*   **`gift_generations`** :
    *   `src/app/api/generate-gift/route.ts` (ligne 148) : `collection.add`
*   **`guest_orders`** :
    *   `functions/index.js` (ligne 254) : `collection.add`
*   **`inventory`** :
    *   `src/app/(admin)/naaya-admin-control/InventoryTab.tsx` (ligne 18) : `query`, `orderBy`, `getDocs`
*   **`orders`** :
    *   `src/app/(admin)/naaya-admin-control/OrdersTab.tsx` (ligne 19) : `query`, `orderBy`
    *   `src/components/dashboard/StoriesGrid.tsx` (lignes 79, 80, 81, 82, 87) : `query`, `where`, `onSnapshot`
    *   `src/lib/firebase/admin-stats.ts` (lignes 17, 90) : `collection`
*   **`products`** :
    *   `scripts/seed-products.js` (lignes 20, 58) : `db.collection`, `doc`
    *   `src/app/(shop)/produits/[slug]/ProductContent.tsx` (lignes 57, 58, 59, 69) : `query`, `where`, `doc`
*   **`registrations`** :
    *   `functions/index.js` (ligne 577) : `collection.add`
    *   `scripts/recreate_collection.mjs` (ligne 19) : `addDoc`
*   **`salon_feedback_2026`** :
    *   `src/app/feedback/page.tsx` (ligne 35) : `addDoc`
*   **`users`** :
    *   `functions/index.js` (ligne 242) : `collection.doc.set`
    *   `src/components/auth/LoginForm.tsx` (lignes 45, 50, 64) : `doc`, `setDoc`
    *   `src/components/dashboard/ProfileForm.tsx` (lignes 71, 136, 169, 214) : `doc`, `setDoc`
    *   `src/hooks/usePremiumStatus.ts` (lignes 50, 51) : `doc`, `onSnapshot`

---

## 5. Analyse des requêtes et Indexes (firestore.indexes.json)

**Indexes composites actuels :**
1.  **Collection `orders`** : `customer_id` (ASCENDING), `created_at` (DESCENDING)
2.  **Collection `orders`** : `customer_id` (ASCENDING), `status` (ASCENDING)
3.  **Collection `audios`** : `univers` (ASCENDING), `date_creation` (DESCENDING)

**Analyse avec le code :**
*   L'index **`orders` sur `customer_id` et `status`** correspond parfaitement à la requête dans `src/components/dashboard/StoriesGrid.tsx` (lignes 81-82) : `where('customer_id', '==', user.uid), where('status', '==', 'paid')`.
*   L'index **`orders` sur `customer_id` et `created_at`** semble être une relique ou prévu pour un historique de commandes trié par date, mais n'est pas explicitement appelé tel quel dans le code client actuel (les requêtes sur l'historique font juste un `query(collection(db, 'orders'), orderBy('created_at', 'desc'))` sans filtrer sur `customer_id` dans `OrdersTab.tsx`, ce qui utilise un index simple).
*   L'index **`audios` sur `univers` et `date_creation`** (identifié dans `firestore.indexes.json`) n'est **jamais utilisé** dans le code analysé. L'application récupère tous les audios avec un simple `getDocs(collection(db, 'audios'))` sans filtre ni tri composé. **Ceci est une anomalie (index défini mais non utilisé, ou requête manquante).**
*   **Requêtes sans index composite :** `src/app/(admin)/naaya-admin-control/InventoryTab.tsx` trie l'inventaire par `type` (DESC). Un index simple est suffisant ici.


---

## 6. Anomalies détectées

Voici les anomalies identifiées, par ordre de priorité (de critique à mineur) :

1. **[CRITIQUE] Faille de sécurité sur la lecture des données (`orders`, `customers`, `inventory`)**
   - **Problème** : Les règles `firestore.rules` autorisent `allow read: if true;` sur ces collections. Le commentaire indique que l'accès est sécurisé car "la page /naaya-admin-control est protégée par mot de passe".
   - **Risque** : Les règles Firestore protègent l'API de base de données, pas l'interface UI. N'importe qui peut requêter la base de données depuis un terminal ou la console du navigateur sans passer par la page web admin. Il y a une fuite potentielle de toute la base client et de l'historique des achats.

2. **[SÉVÈRE] Lecture publique sur `gift_generations`**
   - **Problème** : `allow read: if true;` sur `gift_generations`.
   - **Risque** : Si ces documents contiennent des informations personnelles générées (noms d'enfants, histoires personnalisées), elles sont accessibles publiquement.

3. **[MODÉRÉ] Incohérences de nommage des champs dans le code**
   - **Collection `orders`** : Le code backend et d'admin utilise parfois `createdAt` et `amount` (ex: `admin-stats.ts`), tandis que les règles et d'autres parties du code attendent `created_at` et `total_amount`.
   - **Collection `audios`** : Le code vérifie `data.titre || data.title`, ce qui indique que la donnée n'est pas normalisée en base.

4. **[MINEUR] Collections et règles orphelines / manquantes**
   - `produits` : Présente dans les règles, absente du code (le code utilise `products`).
   - `users/{userId}/shipping_addresses` : Présente dans les règles, non implémentée/utilisée dans le code actuel.
   - `guest_orders` : Écrite par le backend (`functions/index.js`) mais non documentée dans `firestore.rules` (bien que sécurisée par défaut car contournée par l'Admin SDK, il est préférable de la déclarer en `allow read, write: if false;`).

5. **[MINEUR] Risque de spam (Déni de portefeuille)**
   - `audio_generations` et `Home_stories` permettent `allow create: if true;`. Il n'y a pas de limitation de fréquence (Rate Limiting) au niveau de Firestore. Un script malveillant pourrait écrire des milliers de documents et gonfler la facture Firebase.

---

## 7. Recommandations

Voici le plan d'action recommandé pour corriger ces anomalies :

1. **Sécuriser les collections Admin immédiatement (Urgence absolue)**
   - Modifier `firestore.rules` pour `orders`, `customers`, et `inventory`.
   - Remplacer `allow read: if true;` par une vérification stricte.
   - *Option A* : Si la page Admin est accédée via une UI qui utilise l'authentification Firebase, définir des Custom Claims (ex: `request.auth.token.admin == true`).
   - *Option B* : Si la page Admin utilise Next.js Server Components, déplacer la logique de requête (`getDocs`) dans une API Route ou une Server Action utilisant le **Firebase Admin SDK**, et bloquer totalement l'accès public (`allow read: if false;`).

2. **Sécuriser `gift_generations`**
   - Si seul le dashboard admin lit ces données, appliquer la même solution (Admin SDK) et passer la règle à `allow read: if false;`.

3. **Nettoyer les règles de sécurité**
   - Supprimer la collection `produits`.
   - Ajouter la collection `guest_orders` avec `allow read, write: if false;` pour expliciter que seul le backend y accède.
   - (Optionnel) Supprimer `shipping_addresses` si la fonctionnalité n'est pas prévue à court terme.

4. **Normaliser les schémas de données**
   - Effectuer un script de migration sur la base de données réelle pour unifier `titre` / `title` dans la collection `audios`.
   - Unifier `created_at` et `createdAt` dans la collection `orders`, ainsi que `total_amount` et `amount`.

5. **Prévenir le spam d'écriture**
   - Pour les collections ouvertes en écriture (`salon_feedback_2026`, `Home_stories`, `audio_generations`), valider les données entrantes dans les règles (ex: imposer une structure stricte avec `.hasOnly()`, limiter la taille des chaînes de caractères).

---

## 8. Audit : Page Produit vs Firestore (`products/boite-histoire-naaya`)

### Éléments statiques identifiés sur la page (`ProductContent.tsx` / `page.tsx`) :
1. **SEO** : Titre, description, indexation (codés en dur dans `metaBySlug`).
2. **Audio** : 3 pistes de démonstration ("La forêt enchantée", "Le voyage interstellaire", "Les secrets de l'océan") avec titre, catégorie et durée.
3. **Bénéfices (Pourquoi choisir naaya ?)** : 3 items avec icône, titre et description.
4. **Tutoriel (Trois étapes)** : 3 étapes avec icône, titre et texte.
5. **Promesse naaya** : Texte d'introduction, 3 promesses (icône, titre, texte) et citation.
6. **Engagement** : Texte principal et 3 labels.
7. **Abonnement découverte** : Titre, description et prix mensuel.
8. **Médias** : Image de fin ("Cultivez leur imagination").

### Champs manquants dans Firestore pour refléter 100% de la page :
- `type` : `'storybox' | 'audio_story'` (Pour gérer les affichages conditionnels).
- `seo` : Objet contenant `title`, `description`, `image`, `index`.
- `videoUrl` : URL de la vidéo de présentation.
- `audio_samples` : Tableau d'objets `{ title, category, duration, url }`.
- `benefits` : Tableau d'objets `{ icon, title, text }`.
- `tutorial_steps` : Tableau d'objets `{ icon, step, title, text }`.
- `promises` : Tableau d'objets `{ icon, title, text }` (et potentiellement la citation associée).
- `engagements` : Objet `{ text, labels: [{ icon, label }] }`.
- `subscription_info` : Objet `{ title, description, price }`.
- `end_image` : Objet `{ url, title }`.

*Note : Le champ `gallery` existe dans Firestore sous forme de tableau vide, mais devra être peuplé. Le champ `videoUrl` a été demandé pour la flexibilité.*
