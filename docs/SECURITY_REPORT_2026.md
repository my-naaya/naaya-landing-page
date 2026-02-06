# Security Audit Report - Naaya Landing Page
Date: 2026-02-06
Agent: Security Audit Agent

## Summary
The audit focused on the Homepage components and the backend API for newsletter subscriptions. While the SQL handling is secure, critical issues regarding API key exposure and CORS configuration were identified.

---

## [CRITICAL] Hardcoded API Key Exposure
- **Location**: `api/subscribe.php:26`
- **Description**: The Brevo API key (`xkeysib-...`) is hardcoded directly in the source code.
- **Impact**: Complete exposure of the Brevo CRM account. Attackers can leak subscriber emails, send spam, or delete lists.
- **Reproduction**: Access the source file on GitHub or the local filesystem.
- **Remediation**: 
    1. Revoke the current API key immediately in the Brevo dashboard.
    2. Move the new key to an environment variable (`BREVO_API_KEY`).
    3. Update `subscribe.php` to use `getenv('BREVO_API_KEY')` or similar.
- **References**: [OWASP A03:2021 – Sensitive Data Exposure](https://owasp.org/Top10/A03_2021-Sensitive_Data_Exposure/)

---

## [MEDIUM] Insecure CORS Configuration
- **Location**: `api/subscribe.php:8`
- **Description**: `Access-Control-Allow-Origin: *` is used, permitting any domain to interact with the API.
- **Impact**: Opens the subscription service to abuse from third-party sites and increases the attack surface for CSRF-like interactions.
- **Reproduction**: Use `curl` from any origin to POST data to the endpoint.
- **Remediation**: Change `*` to `https://my-naaya.com`.
- **References**: [OWASP A05:2021 – Security Misconfiguration](https://owasp.org/Top10/A05_2021-Security_Misconfiguration/)

---

## [LOW] Console Error Logging in Production
- **Location**: `components/Newsletter.tsx:64`
- **Description**: Technical errors are logged to the browser console via `console.error`.
- **Impact**: Information leakage about internal API structure or error states.
- **Remediation**: Use a production-grade logging service (e.g., Sentry) or silent logging for client-side errors.

---

## Security Checklist Status
- [ ] Strict-Transport-Security (HSTS): **To Verify**
- [ ] Content-Security-Policy (CSP): **To Verify**
- [x] X-Content-Type-Options: **To Verify**
- [x] Injection Protection (SQL): **PASS** (Using PDO prepared statements)
- [x] XSS Protection: **PASS** (React and htmlspecialchars used)
