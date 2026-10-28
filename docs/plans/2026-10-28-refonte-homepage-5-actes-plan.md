# Plan d'implémentation : Refonte de la Page d'Accueil naaya en 5 Actes

**Objectif :** Réorchestrer la page d'accueil de naaya en 5 actes narratifs fluides et immersifs pour maximiser l'émotion, valoriser les contes du monde et clarifier la précommande Ulule.

**Architecture :** Remplacement de la succession de sections isolées par 5 blocs majeurs cohérents. Création du composant interactif `WorldExplorer.tsx` pour faire écouter les 6 continents, allègement du comparatif avec accordéon optionnel, et orchestration dans `src/app/(marketing)/page.tsx`.

**Stack Technique :** Next.js 16 (App Router), React 19, Tailwind CSS v4, Lucide React, HTML5 Audio API.

---

### Tâche 1 : Création du Sélecteur Interactif des Mondes (`WorldExplorer.tsx`)
**Objectif :** Permettre aux parents d'écouter les ambiances sonores des 6 régions culturelles (Afrique, Caraïbes, Asie, Europe, Maghreb, Océanie).

**Fichiers concernés :**
- Créer : `src/components/home/WorldExplorer.tsx`
- Assets audio utilisés : `public/audio/ambiances/*.m4a`

**Sous-étapes :**
1. Définir les métadonnées des 6 régions (nom, drapeau/symbole, citation poétique, fichier audio).
2. Construire l'interface tactile responsive (6 pastilles de sélection + carte d'écoute active).
3. Connecter le lecteur audio HTML5 avec gestion propre de la lecture/pause, volume doux et arrêt automatique lors du changement d'onglet.
4. Styliser selon la charte naaya (teintes terracotta, crème, vert foncé, bordures douces).

---

### Tâche 2 : Restructuration de l'Acte 3 — L'Objet Vivant & Éco-conçu
**Objectif :** Mettre en scène les caractéristiques concrètes de la conteuse (matières biosourcées/recyclées, 0 onde, coque vissée démontable) et proposer le comparatif sensible en premier plan, avec le tableau technique complet repliable en accordéon.

**Fichiers concernés :**
- Modifier : `src/components/ComparisonTable.tsx`

**Sous-étapes :**
1. Ajouter en tête d'acte 3 une présentation visuelle en 3 points clés de l'éco-conception (Plastique 100% recyclé & biosourcé, 100% réparable en 10 minutes, 0 onde).
2. Conserver la comparaison sensible à deux colonnes (« Face à un écran » vs « Avec naaya »).
3. Intégrer le grand tableau comparatif technique dans un volet déroulant propre (« Voir le comparatif technique complet ») afin de ne pas alourdir la lecture rapide des parents sur mobile.

---

### Tâche 3 : Fusion & Harmonisation de l'Acte 4 — L'Héritage Humain
**Objectif :** Regrouper le témoignage sincère du fondateur Christopher Nsiangani et les logos de confiance institutionnels dans un même ensemble chaleureux et rassurant.

**Fichiers concernés :**
- Modifier : `src/components/Founder.tsx`

**Sous-étapes :**
1. Mettre en valeur la citation du fondateur et son engagement pour la transmission culturelle.
2. Intégrer en bas de la section un bandeau sobre de logos partenaires (BPI France, Région Hauts-de-France, France Active, etc.) sous la mention « Ils soutiennent l'aventure naaya ».

---

### Tâche 4 : Orchestration des 5 Actes dans la Page d'Accueil
**Objectif :** Assembler les 5 actes dans l'ordre narratif exact et supprimer les sections devenues redondantes.

**Fichiers concernés :**
- Modifier : `src/app/(marketing)/page.tsx`

**Sous-étapes :**
1. Importer `WorldExplorer` et réagencer les imports.
2. Organiser la structure en 5 Actes distincts et commentés.
3. Vérifier les ancres de navigation (`#how-it-works`, `#newsletter`, `#studio`).

---

### Tâche 5 : Validation Qualité, Sécurité & Lancement du Serveur Local
**Objectif :** S'assurer de l'absence totale de régressions techniques et lancer le serveur de test pour vérification visuelle par l'utilisateur.

**Sous-étapes :**
1. Exécuter le détecteur mécanique Impeccable (`impeccable detect`) sur tous les composants touchés.
2. Lancer la compilation de production (`npm run build`) pour vérifier les 49 routes statiques.
3. Démarrer le serveur local `npm run dev` en arrière-plan et fournir le lien d'accès `http://localhost:3000`.
