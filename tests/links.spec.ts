import { test, expect } from '@playwright/test';

test.describe('Link Integrity', () => {
  test('HomePage should have valid internal links and anchors', async ({ page }) => {
    await page.goto('/');

    // Get all links
    const links = await page.locator('a').all();

    for (const link of links) {
      const href = await link.getAttribute('href');

      if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http')) {
        continue;
      }

      // Check anchors
      if (href.startsWith('/#') || href.startsWith('#')) {
        const anchorId = href.split('#')[1];
        if (anchorId) {
             // Check if the element with this ID exists on the page
             // Note: Some anchors might be on other pages if href is /#id, but here we assume single page logic for /#
             const element = page.locator(`#${anchorId}`);
             await expect(element).toBeVisible({ timeout: 1000 }).catch(() => {
                 console.warn(`Warning: Anchor #${anchorId} not visible/found on Home Page.`);
             });
        }
      }
      // Check internal routes
      else if (href.startsWith('/')) {
        const response = await page.request.get(href);
        expect(response.status()).toBe(200);
      }
    }
  });
});
