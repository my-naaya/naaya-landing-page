# Document de Conception : Refonte de la Page d'Accueil naaya en 5 Actes

**Date** : 2026-10-28  
**Statut** : Validé en Brainstorming  
**Cible** : Page d'accueil (`https://my-naaya.com/`, `src/app/(marketing)/page.tsx`)  

---

## 1. Vision & Objectif

Transformer la page d'accueil de naaya en une **odyssée poétique, chaleureuse et sensorielle en 5 Actes**, supprimant l'accumulation de grilles de cartes répétitives et mettant en scène la véritable conteuse éco-conçue, l'écoute des contes du monde et l'incarnation sincère du fondateur.

---

## 2. Les 5 Actes Immersifs

### Acte 1 : L'Éveil Magique (Hero Sensoriel)
- **Objectif** : Capter l'attention en 5 secondes avec un coup de cœur visuel et sonore immédiat.
- **Contenu** :
  - Titre chaleureux en Quicksand : *« La boîte à histoires sans écran pour vos enfants ❤️ »*.
  - Mise en scène de l'enfant émerveillé et de la conteuse physique naaya avec son badge *« Éco-conçue · 0 onde · 0 écran »*.
  - Boutons d'action arrondis (`rounded-full`) : Découvrir et Rejoindre l'aventure Ulule.
  - Micro-écoute intégrée en 1 clic.

### Acte 2 : Le Voyage des Mondes (Sélecteur Interactif)
- **Objectif** : Faire vivre la diversité culturelle native de naaya par l'écoute.
- **Nouveau composant** : `WorldExplorer.tsx`.
- **Contenu** :
  - 6 pastilles interactives tactiles représentant les escales culturelles : **Afrique, Caraïbes, Asie, Europe, Maghreb, Océanie**.
  - Au clic ou toucher mobile : lecture immédiate de l'ambiance sonore correspondante (extraits audio de 10-15s déjà disponibles dans `public/audio/ambiances/`) et affichage d'une courte citation poétique du conte associé.

### Acte 3 : L'Objet Vivant & Éco-conçu (Anatomie & Comparatif Sensible)
- **Objectif** : Rassurer pleinement les parents sur la qualité, la réparabilité et la bienveillance de l'objet face aux écrans.
- **Contenu** :
  - Les 3 piliers matériels : coque en plastique 100% recyclé et biosourcé, démontable en 10 minutes avec des vis standard, 0 onde Wi-Fi / Bluetooth pendant l'écoute.
  - La comparaison sensible à double colonne : *« Un moment avec écran VS Un voyage avec naaya »*.
  - Accordéon technique replié pour consulter les 7 critères du comparatif technique détaillé sans surcharger le défilement.

### Acte 4 : L'Héritage Humain (La Voix du Fondateur & Partenaires)
- **Objectif** : Donner un visage et une âme au projet, prouver la légitimité parentale et institutionnelle.
- **Contenu** :
  - Le témoignage sincère de Christopher Nsiangani : *« Je voulais laisser un héritage à mes enfants »*.
  - Bandeau épuré des partenaires et soutiens institutionnels (BPI France, Région Hauts-de-France, France Active, Agefiph, CCI).

### Acte 5 : L'Invitation au Voyage (Lancement Ulule & FAQ Essentielle)
- **Objectif** : Convertir l'émotion en inscription qualifiée pour la campagne Ulule.
- **Contenu** :
  - Appel chaleureux au lancement avec l'avantage Early Bird exclusif (-20%).
  - Formulaire d'inscription simple (Prénom + Email) en un clic.
  - FAQ concise répondant aux questions essentielles des parents (prix public de 79€, autonomie, transfert des histoires sans Wi-Fi).

---

## 3. Règles Techniques & Design System
- **Nom de marque** : « naaya » toujours en minuscules.
- **Matières réelles** : Matériaux biosourcés et plastiques recyclés (aucune mention de bois).
- **Tokens Tailwind v4** : `--color-naaya-terracotta`, `--color-naaya-cream`, `--color-naaya-green`, `--color-naaya-sage` (#8ea38c), `--color-naaya-yellow`.
- **Formes** : Boutons en `rounded-full`, cartes en `rounded-3xl` douces.
- **Accessibilité** : Textes ≥ 12px, cibles tactiles mobiles ≥ 48px, contrastes WCAG AA.
