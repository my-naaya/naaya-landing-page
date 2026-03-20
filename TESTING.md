# Testing Checklist

## 1. Build Verification
- [ ] Run `npm run build` to ensure production build succeeds.
- [ ] Verify `out/` directory is created (Next.js Static Export).

## 2. Unit & Integration Tests
- [ ] Run `npm run test` (if applicable).
- [ ] Verify core components render without error.

## 3. Manual Verification (Critical Paths)
- [ ] **Product Page Loading**: The "infinite loading" bug (caused by importmap conflict) must be fixed.
- [ ] **Stripe Checkout**: Click "Je commande" -> Redirects to Stripe Checkout.
- [ ] **Inscription Newsletter** : L'inscription fonctionne (feedback vert) et les données sont enregistrées dans la collection `registrations` de **Firestore**.
- [ ] **Responsive Design**: Check mobile vs desktop views.

## 4. Environment
- [ ] Verify `.env` variables are loaded correctly (e.g., NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY).
