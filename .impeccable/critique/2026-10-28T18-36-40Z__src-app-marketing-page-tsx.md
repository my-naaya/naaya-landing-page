---
target: src/app/(marketing)/page.tsx
total_score: 25
max_score: 36
na_heuristics: 7
p0_count: 1
p1_count: 2
target_identity: "file:/Users/swen/.gemini/antigravity/scratch/naaya-nextjs/src/app/(marketing)/page.tsx"
target_fingerprint: "sha256:694fb726c5da81d9f7ce7e91d9f0bf74c993e4320f8ae008f3915eff42118ed1"
target_path: /Users/swen/.gemini/antigravity/scratch/naaya-nextjs/src/app/(marketing)/page.tsx
timestamp: 2026-10-28T18-36-40Z
slug: src-app-marketing-page-tsx
---
## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|:-----:|-----------|
| 1 | Visibility of System Status | 3.5 | L'AudioPlayer réagit en temps réel (timer, scrub, pause). En revanche, la puce pulsante clignote même en pause. |
| 2 | Match System / Real World | 2.0 | Absence totale de l'objet physique sur la page, SwordIcon inapproprié (épée guerrière), tableau comparatif SaaS B2B froid. |
| 3 | User Control and Freedom | 3.5 | Défilement fluide, scrubbing audio fonctionnel, contrôle de volume et menu mobile clairs. |
| 4 | Consistency and Standards | 1.5 | Token `--color-naaya-sage` faussé (#1a281f), styles de boutons discordants (rounded-full vs rounded-2xl vs rounded-xl), capitalisation "Naaya" au lieu de "naaya". |
| 5 | Error Prevention | 3.5 | Validation d'email en place avec protection contre les doubles clics. |
| 6 | Recognition Rather Than Recall | 2.5 | Extraits audio bien étiquetés, mais sans l'image de la boîte, l'utilisateur peine à se représenter le produit. |
| 7 | Flexibility and Efficiency | n/a | *(Mode Persuade : landing page linéaire destinée au grand public, pas de raccourcis experts)* |
| 8 | Aesthetic and Minimalist Design | 2.0 | Palette chaleureuse mais surabondance de structures identiques (4 séries de 3 cartes d'affilée), halos flous répétés, micro-textes trop petits (<11px). |
| 9 | Error Recovery | 3.5 | Messages de validation formulés en français simple et bienveillant. |
| 10 | Help and Documentation | 2.5 | FAQ AEO présente mais verbeuse et omettant les informations critiques d'achat (prix, autonomie, transfert des contes). |
| **Total** | | **24.5/36** | **Acceptable avec réserves majeures (13.6/20)** |

*(Note re-normalisée sur 36 car l'heuristique 7 est non applicable au mode Persuade).*

---

## Design Specificity Verdict

### Évaluation du Directeur de Design
L'univers de marque naaya possède une âme exceptionnelle : une boîte à histoires audio éco-conçue, sans écran, sans onde, réparable et célébrant la diversité des contes du monde. Pourtant, la réalisation actuelle sur la page d'accueil souffre d'un « syndrome de l'objet fantôme » et d'une « SaaS-ification » visuelle :
1. **La conteuse est invisible** : Aucune photo ou rendu 3D de la boîte naaya n'est affiché sur la page d'accueil, alors que le fichier `naaya_storyteller_box.png` existe dans les assets.
2. **Tableau comparatif B2B** : Une matrice austère digne d'un logiciel SaaS oppose "naaya" à "Leader A, B, C" avec des croix rouges et vertes, au lieu d'exprimer la douceur d'un jouet d'éveil.
3. **Dissonance de l'iconographie** : Dans le Hero, 4 épées de combat (`SwordIcon`) illustrent l'éveil culturel et les moments de partage !
4. **Schizophrénie du modèle mental** : Le visiteur hésite entre un achat immédiat (panier e-commerce), un projet Ulule à venir ("Bientôt sur Ulule"), un studio de personnalisation ou une simple liste d'attente (newsletter).

### Détecteur Mécanique & Preuves de Code
- **Analyse mécanique CLI** : 1 avis consultatif (`advisory`) détecté sur `Newsletter.tsx:84` : `bounce-easing` (`animate-bounce`), créant un sautillements daté et saccadé.
- **Micro-textes illisibles (< 11px)** : 5 violations directes identifiées (`Hero.tsx:109` à 10px, `ComparisonTable.tsx:147` à 9px effectifs, `Footer.tsx:41` à 10.4px).
- **Contraste WCAG** : Le terracotta `#e94e16` sur fond crème `#fffce8` n'offre qu'un ratio de 3.65:1 (conforme pour les grands titres, mais insuffisant pour les micro-badges et labels < 14pt gras).
- **Bugs CSS** : Token `--color-naaya-sage` assigné à `#1a281f` (vert foncé) dans `globals.css`, et classe inexistante `bg-naaya-sand/40` dans `Founder.tsx`.

---

## Overall Impression
Le concept naaya est magnifique et l'extrait audio interactif dès l'en-tête est un coup de génie émotionnel. Cependant, la page d'accueil ressemble actuellement à un prototype assemblé par blocs où l'objet réel n'apparaît jamais et où l'action attendue du visiteur reste confuse. Avec un recalibrage ciblé (présenter la vraie conteuse, unifier l'objectif Ulule, remplacer les épées et harmoniser les tokens), naaya passera d'un "site vitrine hésitant" à une vitrine premium désirable et rassurante.

---

## What's Working
1. **L'expérience audio immersive en tête de page (`AudioPlayer`)** : Pouvoir écouter immédiatement « La Légende du Baobab Sacré » crée une connexion sensorielle et affective directe avec le parent.
2. **L'incarnation chaleureuse du fondateur (`Founder`)** : L'histoire de Christopher Nsiangani apporte une légitimité parentale et humaine irremplaçable qui distingue naaya des géants industriels.
3. **Une promesse de valeur très différenciante** : Le positionnement « diversité culturelle native + 0 écran + durabilité » répond parfaitement aux angoisses des parents modernes vis-à-vis des écrans.

---

## Priority Issues

### [P0] Schizophrénie de l'objectif de conversion (Panier vs Ulule vs Waitlist)
- **Pourquoi c'est critique** : La barre de navigation montre un panier e-commerce (`ShoppingBag`), le Hero arbore un badge "Bientôt sur Ulule", le bouton "Pré-commander" descend vers un champ email, et la section Studio promet une commande avec livraison. Face à cette ambiguïté commerciale, le parent hésite et quitte la page sans agir.
- **Correction** : Aligner l'intégralité de la page sur l'objectif actuel : phase de pré-lancement Ulule. Masquer l'icône de panier sur la page d'accueil, unifier les CTA vers « Rejoindre le lancement Ulule » avec avantage Early Bird (-20%).
- **Commande Impeccable** : `/impeccable clarify`

### [P1] L'objet fantôme : La conteuse naaya est absente de la page
- **Pourquoi c'est critique** : On ne peut pas convaincre un parent ou un grand-parent d'investir 79 € dans un objet physique pour enfant sans lui montrer à quoi il ressemble (forme, bois, boutons adaptés aux petites mains).
- **Correction** : Intégrer l'asset officiel `/assets/naaya_storyteller_box.png` dans le Hero et illustrer les étapes d'usage de `HowItWorks` avec des détails visuels de la boîte plutôt que des icônes abstraites.
- **Commande Impeccable** : `/impeccable shape`

### [P2] Incohérence majeure de l'iconographie : Les épées du Hero
- **Pourquoi c'est critique** : Dans `Hero.tsx`, les 4 atouts de naaya sont illustrés par une épée de combat (`SwordIcon`), antithèse absolue de la bienveillance et de la douceur de l'enfance.
- **Correction** : Remplacer par des icônes porteuses de sens : `Sparkles` (imaginaire), `Heart` ou `Users` (partage), `ShieldCheck` ou `WifiOff` (sans onde), `Globe` (ouverture culturelle).
- **Commande Impeccable** : `/impeccable polish`

### [P3] Token `--color-naaya-sage` défaillant & disparité des styles
- **Pourquoi c'est critique** : Le token `--color-naaya-sage` est calqué sur `#1a281f` (vert foncé), ce qui assombrit violemment tous les badges et liserés subtils. Les boutons oscillent de manière anarchique entre `rounded-2xl`, `rounded-full` et `rounded-xl`.
- **Correction** : Corriger le token sage dans `globals.css` avec une teinte végétale douce (`#7d9382` ou `#97a99a`), et standardiser tous les boutons en `rounded-full` comme stipulé dans `AGENTS.md`.
- **Commande Impeccable** : `/impeccable extract`

### [P4] Monotonie de mise en page (4 séries de 3 cartes d'affilée)
- **Pourquoi c'est critique** : L'enchaînement de 4 grilles identiques (Studio, WhyNaaya, HowItWorks, Reassurance) provoque une fatigue visuelle et dilue l'impact des arguments.
- **Correction** : Rompre le rythme : transformer `HowItWorks` en frise chronologique horizontale pas-à-pas, et regrouper les réassurances techniques et éco-conception dans un bloc Bento asymétrique premium.
- **Commande Impeccable** : `/impeccable layout`

---

## Persona Red Flags

- **Sophie, 34 ans — Mère active pressée** :
  *Red flag* : Cherche le prix et les détails d'utilisation en 30 secondes. Ne trouve aucun tarif (prix 79 € masqué), ne comprend pas comment les histoires sont chargées (absence de Wi-Fi, mais quid du câble/carte SD ?), clique sur "Pré-commander" et tombe sur une simple inscription newsletter. Quitte le site déçue.
- **Marc, 62 ans — Grand-père cherchant un cadeau durable** :
  *Red flag* : Veut offrir un bel objet tactile à son petit-fils. Ne voit aucune photo de la boîte, seulement des dessins d'épées et une photo de fillette. Craint d'acheter un énième gadget plastique inconnu.
- **Léa, 31 ans — Éducatrice & parent engagé** :
  *Red flag* : Séduite par les contes du monde et le 100% réparable. Se heurte à un tableau comparatif agressif avec des croix rouges rappelant les logiciels d'entreprise, détonant avec l'éthique bienveillante de la marque.

---

## Minor Observations
- `StudioHighlight.tsx` capitalise à tort "Naaya" au lieu de "naaya", enfreignant la règle d'or de la marque.
- La classe `bg-naaya-sand/40` dans `Founder.tsx` n'existe pas dans le thème Tailwind, rendant le halo transparent.
- Le cœur animé dans la newsletter (`animate-bounce`) est trop saccadé ; préférer une pulsation d'opacité subtile.
- La puce de démo dans le lecteur audio clignote même lorsque la lecture est en pause.
- Le footer affiche un slogan à 10.4px (`text-[0.65rem]`), sous le seuil d'accessibilité mobile (11px).

---

## Questions to Consider
- Si naaya se lance via Ulule, pourquoi ne pas centrer tout le Hero sur le compte à rebours et l'inscription au tarif préférentiel (-20% early bird) avec une photo éclatante de la conteuse ?
- Pourquoi ne pas proposer dans la section Studio un mini-champ interactif immédiat où le parent saisit le prénom de son enfant pour écouter 5 secondes d'introduction personnalisée avec sa voix ?
- Le tableau comparatif ne gagnerait-il pas à être remplacé par un comparatif émotionnel "Une journée ordinaire avec écran VS Une journée avec naaya" ?
