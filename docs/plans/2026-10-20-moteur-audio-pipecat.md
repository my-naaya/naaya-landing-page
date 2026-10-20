# Plan d'implémentation : Moteur Audio & Habillage Sonore (Inspiré de Pipecat)

**Objectif :** Intégrer l'orchestration audio et l'habillage sonore multiculturel inspirés du framework Pipecat dans le Studio naaya, pour mixer la voix de conteuse Lily (ElevenLabs) avec des nappes musicales douces adaptées à la culture choisie (Afrique, Asie, Caraïbes, Maghreb, etc.) et produire un fichier audio final prêt pour la conteuse naaya.

**Architecture :** Transposition de l'architecture en pipeline et du module `SoundfileMixer` de Pipecat dans notre stack Next.js :
1. Découpage modulaire : Text Processor -> ElevenLabs TTS Service (voix Lily) -> Cultural Soundfile Mixer (ducking musical à 15-20%) -> Audio Player / Exporter.
2. Mixage Web Audio côté client pour une écoute instantanée sans latence et téléchargement direct.
3. Pipeline côté serveur pour l'archivage Firebase Storage et l'envoi du lien d'écoute par email Brevo.

**Stack Technique :** Next.js 16 (App Router), React 19, ElevenLabs TTS API (Modèle multilingue v2, Voix Lily `pFZP5JQG7iQjIQuC4Bku`), Web Audio API (AudioContext, GainNode ducking), Firebase Storage, Brevo API v3, Vitest, TypeScript.

---

### Tâche 1 : Transmission du contexte culturel entre le Studio et le Studio d'enregistrement

**Fichiers concernés :**
- Modifier : `src/app/(admin)/studio/page.tsx`
- Tester : `tests/studio-culture-transfer.test.ts` (ou test unitaire de la logique de stockage)

**Étape 1 : Écrire le test unitaire**
Créer `tests/studio-culture-transfer.test.ts` vérifiant que la culture et le thème sélectionnés sont correctement formattés et enregistrables pour l'espace d'enregistrement.

**Étape 2 : Lancer le test pour vérifier l'échec**
Exécuter : `npm test tests/studio-culture-transfer.test.ts`
Attendu : ÉCHEC (fichier ou fonction non existante).

**Étape 3 : Implémenter la sauvegarde dans le Studio**
Dans `src/app/(admin)/studio/page.tsx` (fonction `handleSaveAndContinue`) :
Enregistrer `selectedCulture` et `selectedTheme` dans `localStorage` sous les clés `naaya_selected_culture` et `naaya_selected_theme`.

**Étape 4 : Lancer le test pour vérifier le succès**
Exécuter : `npm test tests/studio-culture-transfer.test.ts`
Attendu : SUCCÈS (100% vert).

**Étape 5 : Commit atomique**
`git add src/app/(admin)/studio/page.tsx tests/studio-culture-transfer.test.ts`
`git commit -m "feat(studio): persist selected culture and theme for recording pipeline"`

---

### Tâche 2 : Banque sonore culturelle & configuration des ambiances

**Fichiers concernés :**
- Créer : `src/config/audioThemes.ts`
- Créer : dossiers et pistes d'ambiance légères dans `public/audio/ambiances/`
- Tester : `tests/audioThemes.test.ts`

**Étape 1 : Écrire le test unitaire**
Créer `tests/audioThemes.test.ts` vérifiant la résolution d'une ambiance sonore à partir d'une région culturelle (ex: "Afrique" -> kora/balafon, fallback sur ambiance par défaut).

**Étape 2 : Lancer le test pour vérifier l'échec**
Exécuter : `npm test tests/audioThemes.test.ts`
Attendu : ÉCHEC (module inexistant).

**Étape 3 : Écrire le module de configuration**
Créer `src/config/audioThemes.ts` définissant la cartographie des univers culturels naaya :
- `Afrique` : Kora & balafon doux (`/audio/ambiances/afrique.mp3`)
- `Asie` : Flûte & guzheng feutré (`/audio/ambiances/asie.mp3`)
- `Caraïbes` : Guitare insulaire & ressac marin (`/audio/ambiances/caraibes.mp3`)
- `Maghreb` : Oud mélodieux et vent chaud (`/audio/ambiances/maghreb.mp3`)
- `Europe` : Harpe celtique & sous-bois (`/audio/ambiances/europe.mp3`)
- `Amériques` & `Océanie` : ambiances associées.
Générer ou placer des boucles audio d'ambiance ultra-douces et légères.

**Étape 4 : Lancer le test pour vérifier le succès**
Exécuter : `npm test tests/audioThemes.test.ts`
Attendu : SUCCÈS.

**Étape 5 : Commit atomique**
`git add src/config/audioThemes.ts tests/audioThemes.test.ts public/audio/`
`git commit -m "feat(audio): add cultural ambiance sound themes and mapping"`

---

### Tâche 3 : Module de mixage audio inspiré du SoundfileMixer de Pipecat

**Fichiers concernés :**
- Créer : `src/lib/audioMixer.ts`
- Tester : `tests/audioMixer.test.ts`

**Étape 1 : Écrire le test unitaire**
Créer `tests/audioMixer.test.ts` pour tester les calculs de ducking (voix 100%, musique 18%, fondu d'entrée 1.5s, fondu de sortie 2s).

**Étape 2 : Lancer le test pour vérifier l'échec**
Exécuter : `npm test tests/audioMixer.test.ts`
Attendu : ÉCHEC.

**Étape 3 : Implémenter le mixeur Web Audio**
Créer `src/lib/audioMixer.ts` :
- Gestion de l'`AudioContext`
- Chargement simultané de la piste voix et de la piste d'ambiance
- Application des gains (Voice Gain = 1.0, Music Gain = 0.18 avec rampe de volume)
- Gestion du looping propre de la musique de fond
- Export du buffer mixé sous format WAV / MP3 pour téléchargement direct sans re-synthèse

**Étape 4 : Lancer le test pour vérifier le succès**
Exécuter : `npm test tests/audioMixer.test.ts`
Attendu : SUCCÈS.

**Étape 5 : Commit atomique**
`git add src/lib/audioMixer.ts tests/audioMixer.test.ts`
`git commit -m "feat(audio): create Web Audio mixer with dynamic ducking inspired by Pipecat"`

---

### Tâche 4 : Interface du Studio d'enregistrement avec lecteur immersif et sélecteur d'ambiance

**Fichiers concernés :**
- Modifier : `src/app/(admin)/studio/enregistrement/page.tsx`
- Modifier : `src/services/audioService.ts`

**Étape 1 : Modifier le composant Studio d'enregistrement**
- Récupérer automatiquement la culture choisie dans `localStorage`
- Afficher un badge élégant naaya avec l'ambiance musicale sélectionnée (ex: "🌍 Ambiance Afrique : Kora & balafon")
- Proposer un sélecteur permettant au parent de changer ou désactiver la musique de fond s'il le souhaite
- Ajouter un lecteur audio de pré-écoute immersive (Voix de conteuse Lily + Nappe musicale)
- Permettre le téléchargement direct du MP3 mixé pour la conteuse naaya

**Étape 2 : Vérifier le bon rendu et les interactions**
Tester la lecture, la pause, le réglage du volume de fond et le téléchargement.

**Étape 3 : Commit atomique**
`git add src/app/(admin)/studio/enregistrement/page.tsx src/services/audioService.ts`
`git commit -m "feat(studio): add immersive audio player with cultural ambiance selector"`

---

### Tâche 5 : Intégration du pipeline dans l'API de génération complète

**Fichiers concernés :**
- Modifier : `src/app/api/generate-audio/route.ts`
- Tester : `tests/generate-audio.test.ts`

**Étape 1 : Ajouter le paramètre `culturalTheme` dans `/api/generate-audio`**
- Prendre en compte la culture demandée
- Enregistrer les métadonnées culturelles dans Firebase Storage
- Personnaliser l'email Brevo avec l'univers culturel du conte

**Étape 2 : Vérifier les tests d'API**
Exécuter : `npm run test:api`
Attendu : SUCCÈS.

**Étape 3 : Commit atomique**
`git add src/app/api/generate-audio/route.ts tests/`
`git commit -m "feat(api): integrate cultural theme metadata and delivery in audio pipeline"`

---

### Tâche 6 : Vérification globale, tests et sécurité

**Fichiers concernés :**
- Exécuter la suite complète Vitest
- Exécuter `npm run build` pour garantir 0 erreur TypeScript et 0 warning bloquant
- Vérification `TESTING.md` et `SECURITY.md`
- Mise à jour du journal Obsidian du jour (`2026-10-20 - Journal Antigravity.md`)
