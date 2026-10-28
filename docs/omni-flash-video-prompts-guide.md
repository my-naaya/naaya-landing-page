# Guide Officiel : Rédaction de Prompts Vidéo pour Gemini Omni Flash & Veo

Ce guide synthétise l'ensemble des directives officielles Google pour la génération de vidéos avec les modèles **Gemini Omni Flash** (`gemini-omni-1.1-flash-preview`) et **Veo**. Il sert de référence permanente pour concevoir des prompts vidéo à fort impact visuel.

---

## 1. Les 3 Modes d'Utilisation de Gemini Omni Flash

1. **Text-to-Video (Texte vers Vidéo)** : Description intégrale de la scène à partir d'un prompt textuel. Format par défaut : 16:9 (paysage).
2. **Image(s)-to-Video (Image vers Vidéo)** : Animation d'une image de référence (ou jusqu'à 5 images d'inspiration). Le format hérite de l'image source.
3. **First & Last Frame (Interpolation Début / Fin)** : Génération d'une transition continue et cohérente entre une image de départ (`first_frame`) et une image d'arrivée (`last_frame`).
4. **Video-to-Video & Retouche Multi-tours (Chat)** : Modification successive d'un clip par itérations conversationnelles.

---

## 2. Anatomie d'un Prompt Parfait (Les 8 Blocs Clés)

Un prompt performant ne se résume pas à une phrase vague. Il décompose la vision en couches descriptives :

### ① Le Sujet (Qui ou Quoi ?)
- **Objectif** : Être précis pour éviter les clichés génériques de l'IA.
- **Exemples** :
  - *Personne* : « un boulanger artisanal aux mains farinées, tablier en lin écru, regard chaleureux ».
  - *Créature / Animal* : « un renard roux vif et curieux au pelage dense ».
  - *Objet* : « une boîte à musique en bois gravé avec engrenages dorés visibles ».

### ② L'Action (Que se passe-t-il ?)
- **Objectif** : Décrire le verbe principal, la direction du mouvement et les micro-actions.
- **Micro-mouvements** : Mèche de cheveux soulevée par la brise, clignement d'yeux subtil, feuilles qui bruissent.
- **Progression** : Évolution séquentielle des émotions ou des gestes dans l'espace.

### ③ La Scène & le Contexte (Où et Quand ?)
- **Environnement** : Intérieur douillet (salon scandinave avec feu de cheminée) ou extérieur grandiose (clairière baignée de brume).
- **Temporalité & Météo** : Golden hour (heure dorée), crépuscule d'été, pluie fine avec reflets au sol.
- **Particules & Ambiance** : Poussières flottant dans un rai de lumière, vapeur chaude, flocons légers.

### ④ L'Angle de Caméra (Point de vue)
- **Eye-level (Hauteur des yeux)** : Neutre, immersif, naturel.
- **Low-angle (Contre-plongée)** : Caméra en bas pointée vers le haut (donne autorité, grandeur, héroïsme).
- **High-angle (Plongée)** : Caméra au-dessus (rend le sujet vulnérable ou situe son environnement).
- **Bird’s-eye view (Vue aérienne / Zénithale)** : Vue du ciel à la verticale façon carte.
- **Close-up (Gros plan) & Extreme close-up (Très gros plan)** : Cadrage serré sur le visage, les yeux ou une texture précise.
- **Over-the-shoulder (Au-dessus de l'épaule)** : Idéal pour les dialogues ou interactions.
- **POV (Point de vue subjectif)** : La caméra est les yeux du spectateur.

### ⑤ Le Mouvement de Caméra (Dynamisme cinématique)
- **Static shot (Plan fixe)** : Stabilité totale pour apprécier le calme ou le mouvement interne du sujet.
- **Pan (Panoramique horizontal)** : Pivot de gauche à droite ou droite à gauche.
- **Tilt (Inclinaison verticale)** : Pivot vers le haut ou vers le bas.
- **Dolly (Avant / Arrière)** : Déplacement physique de la caméra vers ou loin du sujet.
- **Tracking shot (Travelling)** : La caméra suit le sujet en déplacement parallèle.
- **Pedestal (Élévation verticale)** : La caméra monte ou descend verticalement sur un axe fixe.
- **Zoom (In / Out)** : Zoom optique sans déplacer la caméra.
- **Crane / Drone shot (Plan grue / Drone)** : Mouvements amples et fluides dans les airs.
- **Handheld / Shaky cam (Caméra portée)** : Léger tremblement naturel (style documentaire, spontanéité).
- **Arc shot (Plan en arc)** : Rotation circulaire fluide à 180° ou 360° autour du sujet.

### ⑥ Optique, Lumière & Profondeur de Champ
- **Shallow depth of field (Faible profondeur de champ)** : Sujet parfaitement net, arrière-plan flouté avec un bokeh crémeux.
- **Deep depth of field (Grande profondeur de champ)** : Tout est net du premier à l'arrière-plan.
- **Rack focus (Bascule de mise au point)** : Déplacement progressif de la netteté d'un objet A au premier plan vers un sujet B au second plan.
- **Éclairage** : Lumière volumétrique (god rays), éclairage Rembrandt, contre-jour (silhouette dorée), néons cyberpunk.

### ⑦ Éléments Temporels (Rythme)
- **Slow motion (Ralenti)** : Ralenti cinématique (idéal pour les liquides, éclats, envolées d'oiseaux).
- **Time-lapse (Accéléré)** : Défilement accéléré (passage du jour à la nuit, éclosion d'une fleur).

### ⑧ Audio & Sound Design (Veo / Omni)
- Spécifier les sons souhaités :
  - **Bruitages (SFX)** : « sound of crisp autumn leaves crunching underfoot ».
  - **Bruit ambiant** : « distant chirping of birds and a gentle rustling breeze ».
  - **Dialogues** : Préciser le texte exact entre guillemets (« The grandfather smiles and says: "C'est l'heure de notre voyage." »).

---

## 3. Règle Cruciale pour les Prompts Négatifs (Negative Prompts)

- **À PROSCRIRE** : Phrases avec des négations (« ne pas mettre d'arbres », « sans texte », « pas de flou »). Les IA traitent souvent les mots-clés de façon associative et risquent d'ajouter l'élément indésirable !
- **À APPLIQUER** : Une simple liste de mots-clés séparés par des virgules décrivant les éléments bannis :
  > `text, watermark, blurry, low resolution, plastic skin, distorted anatomy, modern buildings`

---

## 4. Spécificités de l'Interpolation "First Frame to Last Frame"

Pour générer une vidéo fluide entre deux images fixes :
1. **Fournir l'image de départ (`first_frame`)** : Point de départ figé de la séquence.
2. **Fournir l'image de fin (`last_frame`)** : État final exact attendu.
3. **Le Prompt d'interpolation** : Il doit impérativement décrire **le trajet, la métamorphose ou la transition temporelle** qui relie ces deux instants :
   - Trajectoire du personnage ou des objets.
   - Changement d'éclairage ou de décor (ex: passage du jour au crépuscule).
   - Mouvement de caméra reliant les deux points de vue.

---

## 5. Paramètres Techniques Supportés

| Paramètre | Options Disponibles |
| :--- | :--- |
| **Modèle** | `gemini-omni-1.1-flash-preview` / `veo-3.1` |
| **Résolution** | 360p, 720p (par défaut), 1080p, 4k |
| **Durée** | De 3s à 10s (ex: `5s`, `10s`) |
| **Format (Aspect Ratio)** | `16:9` (paysage horizontal), `9:16` (vertical / mobile) |
