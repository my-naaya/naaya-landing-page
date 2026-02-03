import { test, expect } from '@playwright/test';

test('take screenshots', async ({ page }) => {
  // Homepage
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'verification/homepage.png', fullPage: true });

  // Shop Page
  await page.goto('/boutique');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'verification/shoppage.png', fullPage: true });

  // Universe Page
  await page.goto('/univers-naaya');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'verification/universe.png', fullPage: true });

  // Product Page (Draft)
  await page.goto('/produit/boite-a-histoires-naaya-edition-decouverte');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'verification/productpage.png', fullPage: true });
});
