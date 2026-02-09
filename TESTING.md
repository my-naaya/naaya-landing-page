# Testing Checklist

## 1. Build Verification
- [ ] Run `npm run build` to ensure production build succeeds.
- [ ] Verify `dist/` directory is created.

## 2. Unit & Integration Tests
- [ ] Run `npm run test` (if applicable).
- [ ] Verify core components render without error.

## 3. Manual Verification (Critical Paths)
- [ ] **Product Page Loading**: The "infinite loading" bug (caused by importmap conflict) must be fixed.
- [ ] **Stripe Checkout**: Click "Je commande" -> Redirects to Stripe Checkout.
- [ ] **Newsletter Signup**: Form submission works and calls /api/subscribe.php.
- [ ] **Responsive Design**: Check mobile vs desktop views.

## 4. Environment
- [ ] Verify `.env` variables are loaded correctly (e.g., VITE_STRIPE_PUBLISHABLE_KEY).
