# Conformité RGPD & Protection des Données Biométriques Vocales
**Projet : naaya (Conteuse audio éco-conçue pour enfants de 3 à 8 ans)**  
*Date de mise à jour : Novembre 2026 — Réf. Conformité Investisseurs & CNIL*

---

## 1. Résumé Exécutif pour le Comité d'Investissement

Dans le cadre de son développement technologique et de son offre de contes audio personnalisés, **naaya** applique une politique stricte de **Privacy by Design** (protection de la vie privée dès la conception), en conformité intégrale avec le **Règlement Général sur la Protection des Données (RGPD - Règlement UE 2016/679)** et les recommandations de la **CNIL**.

Face aux enjeux éthiques et juridiques entourant la voix et la protection de l'enfance, l'architecture naaya repose sur une séparation nette entre la **synthèse vocale officielle (Text-To-Speech)** et la **personnalisation vocale familiale (voix des parents)**.

---

## 2. Matrice d'Analyse des Risques & Traitements

| Cas d'usage | Donnée traitée | Statut Juridique (RGPD) | Mesures de Sécurité & Conformité naaya |
| :--- | :--- | :--- | :--- |
| **A. Contes Officiels naaya (Studio & Boîte)** | Texte d'histoire uniquement (Voix de synthèse studio *Lily*) | **Aucune donnée biométrique** | • Aucun enregistrement audio client.<br>• Le texte transmis au sous-traitant (ElevenLabs) est assaini automatiquement (`sanitizeTextForTTS`) pour éliminer tout identifiant personnel. |
| **B. Personnalisation parentale (Optionnelle)** | Échantillon vocal d'un parent majeur pour raconter les histoires | **Donnée Biométrique (Art. 9 RGPD - Catégorie Particulière)** | • **Consentement explicite** préalable et obligatoire (case non pré-cochée).<br>• **Interdiction stricte** de captation/clonage sur des voix d'enfants mineurs.<br>• **Pseudonymisation totale** : session chiffrée opaque (`voice_anon_*`).<br>• **Clause de non-entraînement** : refus strict de réutilisation des voix pour réentraîner des IA tierces.<br>• **Droit à l'effacement immédiat (Art. 17)** : purge en 1 clic. |

---

## 3. Les 4 Piliers Techniques Implémentés dans naaya

### 1. Consentement Éclairé & Actif (Article 9 RGPD)
* Composant dédié : `VoiceConsentCheckbox.tsx`.
* Aucune case n'est pré-cochée.
* L'enregistrement audio dans le Studio naaya est verrouillé côté code tant que le parent n'a pas validé son accord explicite.
* La politique de confidentialité détaille en langage clair le périmètre exact du traitement.

### 2. Pseudonymisation & Cloisonnement (Privacy by Design)
* Module dédié : `src/lib/anonymizer.ts`.
* Aucune donnée nominative (nom, prénom, adresse e-mail) n'est transmise aux prestataires externes de voix.
* Les métadonnées associées aux fichiers audio dans Google Firebase Storage sont hachées en SHA-256 (`recipientHash`), empêchant toute corrélation non autorisée.

### 3. Encadrement des Sous-Traitants & Clause Anti-Entraînement
* Accord de traitement de données (DPA) avec ElevenLabs et Google Cloud fondé sur les Clauses Contractuelles Types (CCT) de la Commission Européenne.
* Garantie contractuelle que les échantillons audio traités ne sont ni conservés pour des banques publiques ni utilisés pour l'apprentissage de modèles d'IA générative.

### 4. Droit à l'Effacement en 1 Clic (Article 17 RGPD)
* Route API dédiée : `/api/user/delete-voice`.
* Permet au client de purger instantanément ses fichiers audio dans Firebase Storage et de commander la destruction immédiate de son profil vocal chez le prestataire.
* Protection native interdisant la suppression accidentelle des voix système partagées.

---

## 4. Souveraineté & Feuille de Route d'Infrastructure Européenne

Pour garantir son indépendance technologique et optimiser la rentabilité unitaire de ses coûts de diffusion à grande échelle, la feuille de route technique de naaya prévoit :
1. **Court terme (Phase actuelle)** : Exploitation de l'API ElevenLabs sous contrat DPA avec chiffrement de bout en bout et hébergement européen (Firebase région `eur3` / `europe-west1`).
2. **Moyen terme (Scale-up post-amorçage)** : Déploiement d'un modèle open source auto-hébergé (ex: Kokoro-TTS / XTTS) sur une infrastructure de serveurs souverains situés en France/UE, garantissant 100 % d'autonomie et un coût marginal proche de zéro.

---

*Document certifié conforme à l'architecture applicative de naaya (tests unitaires et CI/CD validés).*
