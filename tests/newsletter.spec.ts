import { test, expect } from '@playwright/test';

/**
 * Test Writing Agent - Strategic Test Coverage
 * Scenario: Newsletter Subscription Functionality
 */

test.describe('Newsletter Subscription', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to homepage and scroll to newsletter
    await page.goto('/');
    const newsletter = page.locator('#newsletter');
    await newsletter.scrollIntoViewIfNeeded();
  });

  test('should_show_success_message_when_valid_data_is_submitted', async ({ page }) => {
    // Arrange
    const firstName = 'TestUser';
    const email = 'testuser@example.com';
    
    // Mock the API response
    await page.route('**/api/subscribe.php', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, message: 'Inscription réussie !' }),
      });
    });

    // Act
    await page.fill('#firstName', firstName);
    await page.fill('#email', email);
    await page.click('button[type="submit"]');

    // Assert
    await expect(page.locator('text=Merci TestUser !')).toBeVisible();
    await expect(page.locator('text=Vous êtes bien sur la liste.')).toBeVisible();
  });

  test('should_show_error_message_when_first_name_is_missing', async ({ page }) => {
    // Arrange
    const email = 'testuser@example.com';

    // Act
    await page.fill('#email', email);
    await page.click('button[type="submit"]');

    // Assert
    // Since 'required' attribute is present, the browser might block submission.
    // We check if the custom error message is shown if validation bypass occurs (or just check the message)
    await expect(page.locator('text=Veuillez entrer votre prénom.')).toBeVisible();
  });

  test('should_show_error_message_when_email_is_invalid', async ({ page }) => {
    // Arrange
    await page.fill('#firstName', 'Test');
    await page.fill('#email', 'invalid-email');

    // Act
    await page.click('button[type="submit"]');

    // Assert
    await expect(page.locator('text=Veuillez entrer une adresse email valide.')).toBeVisible();
  });

  test('should_handle_server_error_gracefully', async ({ page }) => {
    // Arrange
    await page.route('**/api/subscribe.php', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, message: 'Server Error' }),
      });
    });

    // Act
    await page.fill('#firstName', 'Test');
    await page.fill('#email', 'test@example.com');
    await page.click('button[type="submit"]');

    // Assert
    await expect(page.locator("text=Une erreur est survenue lors de l'inscription.")).toBeVisible();
  });
});
