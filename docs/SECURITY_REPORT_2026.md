# Security Audit Report - Naaya Landing Page
Date: 2026-02-09
Agent: Security Audit Agent (Antigravity)

## Summary
Audit de sécurité complet effectué selon les règles `SECURITY.md`. Les failles critiques identifiées le 2026-02-06 ont été corrigées. Ce rapport documente les vulnérabilités trouvées et les corrections appliquées.

---

## Failles Corrigées ✅

### [CRITIQUE] Règles Firestore ouvertes à tous → CORRIGÉ
- **Emplacement** : `firestore.rules`
- **Problème** : `allow read, write: if true;` autorisait n'importe qui à lire/écrire toute la base.
- **Correction appliquée** :
    - Accès public bloqué par défaut (`allow read, write: if false;`).
    - Collection `registrations` : seule la création (`create`) est autorisée, avec des validations strictes (email, prénom, champs limités).
    - Admin SDK (Antigravity, GitHub Actions, Google Jules) : accès total automatique (contourne les règles).
- **Référence** : [OWASP A01:2021 – Broken Access Control](https://owasp.org/Top10/A01_2021-Broken_Access_Control/)

### [MOYEN] Absence de headers de sécurité HTTP → CORRIGÉ
- **Emplacement** : `firebase.json`
- **Correction appliquée** : Ajout de 7 en-têtes de sécurité :
    - ✅ `Strict-Transport-Security` (HSTS, 2 ans, preload)
    - ✅ `Content-Security-Policy` (CSP adaptée aux services : GTM, Axeptio, Firebase, Brevo, Google Fonts, esm.sh, Cal.com)
    - ✅ `X-Content-Type-Options: nosniff`
    - ✅ `X-Frame-Options: SAMEORIGIN`
    - ✅ `X-XSS-Protection: 1; mode=block`
    - ✅ `Referrer-Policy: strict-origin-when-cross-origin`
    - ✅ `Permissions-Policy` (caméra, micro, géolocalisation, paiement désactivés)
- **Référence** : [OWASP A05:2021 – Security Misconfiguration](https://owasp.org/Top10/A05_2021-Security_Misconfiguration/)

### [MOYEN] Fichier SQL exposé publiquement → CORRIGÉ
- **Emplacement** : `api/create_table.sql`
- **Correction appliquée** : Mise à jour du `.htaccess` pour interdire l'accès aux fichiers `.sql`, `.bak`, `.log`, `.ini`, `.conf`.
- **Référence** : [CWE-538 – Insertion of Sensitive Information into Externally-Accessible File](https://cwe.mitre.org/data/definitions/538.html)

### [BAS] Console error en production → CORRIGÉ
- **Emplacement** : `components/Newsletter.tsx:64`
- **Correction appliquée** : Remplacement du `console.error` par un commentaire silencieux.
- **Référence** : [CWE-209 – Generation of Error Message Containing Sensitive Information](https://cwe.mitre.org/data/definitions/209.html)

### [MOYEN] Absence de Rate Limiting sur l'API Newsletter → CORRIGÉ
- **Emplacement** : `api/subscribe.php`, `components/Newsletter.tsx`
- **Correction appliquée** : Intégration de **Google reCAPTCHA v3**. Le serveur valide désormais un jeton de sécurité invisible avant toute inscription.
- **Référence** : [OWASP A05:2021 – Security Misconfiguration](https://owasp.org/Top10/A05_2021-Security_Misconfiguration/)

---

## Failles précédemment corrigées (2026-02-06)

### [CRITIQUE] Clé API Brevo en dur dans le code → CORRIGÉ
- Migration vers fichier `.env` protégé par `.htaccess`.

### [MOYEN] CORS ouvert (`Access-Control-Allow-Origin: *`) → CORRIGÉ
- Restriction aux domaines `my-naaya.com` et `localhost` (dev uniquement).

---

## Points restants à surveiller ⚠️

### [BAS] Origines localhost dans CORS
- **Emplacement** : `api/subscribe.php:11-12`
- **Note** : Les origines `localhost:3000` et `localhost:5173` doivent être retirées avant la mise en production finale.

---

## Security Headers Checklist
- [x] Strict-Transport-Security (HSTS)
- [x] Content-Security-Policy (CSP)
- [x] X-Content-Type-Options: nosniff
- [x] X-Frame-Options: SAMEORIGIN
- [x] X-XSS-Protection: 1; mode=block
- [x] Referrer-Policy
- [x] Permissions-Policy
- [x] Injection Protection (SQL) : PDO prepared statements
- [x] XSS Protection : React + htmlspecialchars
- [x] Secrets dans .env (pas dans le code)
- [x] CORS restreint aux domaines autorisés
- [x] Fichiers sensibles protégés (.env, .sql)
