# Security Checklist

## 1. Secrets Management
- [ ] Ensure NO hardcoded API keys in frontend code (except public keys like Stripe Publishable Key).
- [ ] Ensure `.env` files are in `.gitignore`.
- [ ] Ensure backend API keys (Stripe Secret Key) are loaded from environment variables server-side.

## 2. API Security
- [ ] Verify CORS headers are strict (whitelist domains).
- [ ] Verify input validation (e.g., `productSlug` in `create-checkout-session.php`).
- [ ] Ensure HTTPS is enforced in production.

## 3. Frontend Security
- [ ] **Analyze CSP**: Check `firebase.json` headers to prevent XSS.
- [ ] **Dependencies**: Ensure no vulnerable packages are used (audit via `npm audit`).
- [ ] **Clean Code**: Remove unused scripts (e.g., importmaps pointing to external CDNs).

## 4. Data Privacy (RGPD)
- [ ] Ensure user data collection is minimized.
- [ ] Check Google Analytics/Tag Manager consent compliance.
