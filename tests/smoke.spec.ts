import { test, expect } from '@playwright/test';

const routes = [
  '/',
  '/univers-naaya',
  '/boutique',
  '/offres',
  '/commande-reussie',
  '/blog',
  '/connexion',
  '/inscription',
  '/compte',
  '/mentions-legales',
  '/conditions-generales-utilisation',
  '/politique-de-confidentialite',
  '/gestion-des-cookies',
];

for (const route of routes) {
  test(`should load route ${route}`, async ({ page }) => {
    const response = await page.goto(route);
    // Check if status is 200 or 304 (Not Modified)
    expect(response?.status()).toBe(200);

    // Check for basic layout elements to ensure no white screen crash
    // We expect at least a nav or a footer or a main
    await expect(page.locator('nav').first()).toBeVisible();
    await expect(page.locator('footer').first()).toBeVisible();
  });
}

test('should load product page (placeholder)', async ({ page }) => {
  // Assuming the app handles unknown slugs gracefully or shows a specific product
  // If this fails, we'll know we need to fix the route handling
  const response = await page.goto('/produit/test-slug');
  // It might be 200 with "Product not found" or actual 404 depending on implementation
  // For now, let's just see if it crashes (500)
  expect(response?.status()).not.toBe(500);
});
