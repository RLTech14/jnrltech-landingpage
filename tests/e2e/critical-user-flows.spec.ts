import { test, expect } from '@playwright/test';

// Critical User Flows - 10% of testing strategy
// Focus on the most important user journeys that must work

test.describe('Critical User Flows', () => {
  test.beforeEach(async ({ page }) => {
    // Start from the homepage for each test
    await page.goto('/');
    
    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');
  });

  test.describe('Newsletter Subscription Flow', () => {
    test('user can successfully subscribe to newsletter', async ({ page }) => {
      // Navigate to the newsletter section
      await page.getByRole('button', { name: /navigate to contact section/i }).click();
      
      // Wait for scroll to complete
      await page.waitForTimeout(1000);
      
      // Find and fill the email input
      const emailInput = page.getByPlaceholder(/enter your email/i);
      await expect(emailInput).toBeVisible();
      
      await emailInput.fill('test@example.com');
      
      // Click subscribe button
      const subscribeButton = page.getByRole('button', { name: /subscribe to newsletter/i });
      await subscribeButton.click();
      
      // Wait for success message (alert)
      page.on('dialog', async dialog => {
        expect(dialog.message()).toContain("Thank you for subscribing");
        await dialog.accept();
      });
      
      // Verify the input is cleared after successful submission
      await expect(emailInput).toHaveValue('');
    });

    test('user sees validation error for invalid email', async ({ page }) => {
      // Navigate to newsletter section
      await page.getByRole('button', { name: /navigate to contact section/i }).click();
      await page.waitForTimeout(1000);
      
      // Enter invalid email
      const emailInput = page.getByPlaceholder(/enter your email/i);
      await emailInput.fill('invalid-email');
      
      // Try to subscribe
      await page.getByRole('button', { name: /subscribe to newsletter/i }).click();
      
      // Check for validation error
      await expect(page.getByText(/please enter a valid email address/i)).toBeVisible();
    });

    test('user cannot submit empty email', async ({ page }) => {
      // Navigate to newsletter section
      await page.getByRole('button', { name: /navigate to contact section/i }).click();
      await page.waitForTimeout(1000);
      
      // Try to subscribe without entering email
      const subscribeButton = page.getByRole('button', { name: /subscribe to newsletter/i });
      
      // Button should be disabled when input is empty
      await expect(subscribeButton).toBeDisabled();
    });
  });

  test.describe('Phone Contact Flow', () => {
    test('user can initiate phone call from header', async ({ page }) => {
      // Find phone button in header
      const phoneButton = page.getByRole('button', { name: /call \(405\) 672-2555/i });
      await expect(phoneButton).toBeVisible();
      
      // Click should be possible (we can't test actual phone call in browser)
      await phoneButton.click();
      
      // Verify button is still there (no errors thrown)
      await expect(phoneButton).toBeVisible();
    });

    test('user can initiate phone call from hero section', async ({ page }) => {
      // Find phone link in hero section
      const heroPhoneLink = page.getByRole('link', { name: /call now \(405\) 672-2555/i });
      await expect(heroPhoneLink).toBeVisible();
      
      // Verify it has correct href
      await expect(heroPhoneLink).toHaveAttribute('href', 'tel:(405) 672-2555');
    });
  });

  test.describe('Navigation Flow', () => {
    test('user can navigate through all main sections', async ({ page }) => {
      // Test navigation to Services
      await page.getByRole('button', { name: /navigate to services section/i }).click();
      await page.waitForTimeout(500);
      
      // Verify services section is visible
      await expect(page.getByText(/our premium services/i)).toBeVisible();
      
      // Test navigation to About
      await page.getByRole('button', { name: /navigate to about section/i }).click();
      await page.waitForTimeout(500);
      
      // Verify about section is visible
      await expect(page.getByText(/50\+ years of excellence/i)).toBeVisible();
      
      // Test navigation to Reviews
      await page.getByRole('button', { name: /navigate to reviews section/i }).click();
      await page.waitForTimeout(500);
      
      // Verify testimonials section is visible
      await expect(page.getByText(/what our customers say/i)).toBeVisible();
      
      // Test navigation to Contact
      await page.getByRole('button', { name: /navigate to contact section/i }).click();
      await page.waitForTimeout(500);
      
      // Verify contact section is visible
      await expect(page.getByText(/visit us today/i)).toBeVisible();
    });
  });

  test.describe('Mobile Navigation Flow', () => {
    test('user can navigate using mobile menu', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      
      // Open mobile menu
      const menuButton = page.getByRole('button').filter({ hasText: /menu/i }).first();
      await menuButton.click();
      
      // Wait for menu to open
      await page.waitForTimeout(500);
      
      // Click on Services in mobile menu
      const mobileServicesButton = page.getByRole('button', { name: /navigate to services section/i }).last();
      await mobileServicesButton.click();
      
      // Verify navigation worked and menu closed
      await expect(page.getByText(/our premium services/i)).toBeVisible();
    });
  });

  test.describe('Services Display Flow', () => {
    test('user can view all service offerings', async ({ page }) => {
      // Navigate to services section
      await page.getByRole('button', { name: /navigate to services section/i }).click();
      await page.waitForTimeout(500);
      
      // Verify all main services are displayed
      const serviceCards = page.locator('[data-testid="service-card"]').or(page.locator('.hover\\:shadow-xl'));
      
      // Check for service titles
      await expect(page.getByText(/dry cleaning/i)).toBeVisible();
      await expect(page.getByText(/wash & fold/i)).toBeVisible();
      await expect(page.getByText(/wedding & formal/i)).toBeVisible();
      await expect(page.getByText(/household items/i)).toBeVisible();
      await expect(page.getByText(/alterations & repairs/i)).toBeVisible();
      await expect(page.getByText(/corporate services/i)).toBeVisible();
      
      // Check for service features
      await expect(page.getByText(/professional spot removal/i)).toBeVisible();
      await expect(page.getByText(/eco-friendly/i)).toBeVisible();
    });
  });

  test.describe('FAQ Interaction Flow', () => {
    test('user can expand and collapse FAQ items', async ({ page }) => {
      // Scroll to FAQ section
      await page.evaluate(() => {
        const faqSection = document.querySelector('h2:has-text("Frequently Asked Questions")');
        if (faqSection) {
          faqSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
      
      await page.waitForTimeout(1000);
      
      // Find and click first FAQ item
      const faqTrigger = page.getByText(/how is wash and fold laundry cleaned/i);
      await expect(faqTrigger).toBeVisible();
      
      // Initially content should not be visible
      await expect(page.getByText(/we will sort your items/i)).not.toBeVisible();
      
      // Click to expand
      await faqTrigger.click();
      
      // Content should now be visible
      await expect(page.getByText(/we will sort your items/i)).toBeVisible();
      
      // Click again to collapse
      await faqTrigger.click();
      
      // Content should be hidden
      await expect(page.getByText(/we will sort your items/i)).not.toBeVisible();
    });
  });

  test.describe('Contact Information Flow', () => {
    test('user can view all contact information', async ({ page }) => {
      // Navigate to contact section
      await page.getByRole('button', { name: /navigate to contact section/i }).click();
      await page.waitForTimeout(500);
      
      // Verify all contact information is displayed
      await expect(page.getByText(/3324 S\.E\. 15th Street/i)).toBeVisible();
      await expect(page.getByText(/Del City, OK 73115/i)).toBeVisible();
      await expect(page.getByText(/\(405\) 672-2555/i)).toBeVisible();
      await expect(page.getByText(/Monday - Friday: 6:00am - 5:00pm/i)).toBeVisible();
      await expect(page.getByText(/24\/7 Drop-Off Kiosk/i)).toBeVisible();
    });
  });

  test.describe('Performance and Loading', () => {
    test('page loads within acceptable time', async ({ page }) => {
      const startTime = Date.now();
      
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      const loadTime = Date.now() - startTime;
      
      // Page should load within 5 seconds
      expect(loadTime).toBeLessThan(5000);
      
      // Critical elements should be visible
      await expect(page.getByText(/jack's cleaners/i)).toBeVisible();
      await expect(page.getByText(/quality dry cleaning services/i)).toBeVisible();
    });

    test('page is responsive on different screen sizes', async ({ page }) => {
      // Test mobile
      await page.setViewportSize({ width: 375, height: 667 });
      await expect(page.getByText(/jack's cleaners/i)).toBeVisible();
      
      // Test tablet
      await page.setViewportSize({ width: 768, height: 1024 });
      await expect(page.getByText(/jack's cleaners/i)).toBeVisible();
      
      // Test desktop
      await page.setViewportSize({ width: 1200, height: 800 });
      await expect(page.getByText(/jack's cleaners/i)).toBeVisible();
    });
  });

  test.describe('Error Handling', () => {
    test('page handles network errors gracefully', async ({ page }) => {
      // Block network requests to simulate offline
      await page.route('**/api/newsletter', route => {
        route.abort();
      });
      
      // Try to subscribe
      await page.getByRole('button', { name: /navigate to contact section/i }).click();
      await page.waitForTimeout(500);
      
      const emailInput = page.getByPlaceholder(/enter your email/i);
      await emailInput.fill('test@example.com');
      
      await page.getByRole('button', { name: /subscribe to newsletter/i }).click();
      
      // Should show error message
      await expect(page.getByText(/something went wrong/i)).toBeVisible();
    });
  });

  test.describe('Accessibility', () => {
    test('page meets basic accessibility requirements', async ({ page }) => {
      // Check for proper heading structure
      const h1 = page.locator('h1');
      await expect(h1).toBeVisible();
      
      // Check for alt text on images
      const images = page.locator('img');
      const imageCount = await images.count();
      
      for (let i = 0; i < imageCount; i++) {
        const img = images.nth(i);
        const alt = await img.getAttribute('alt');
        // Images should either have alt text or be decorative
        expect(alt !== null).toBeTruthy();
      }
      
      // Check for keyboard navigation
      await page.keyboard.press('Tab');
      const focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();
    });

    test('forms have proper labels', async ({ page }) => {
      // Navigate to contact section
      await page.getByRole('button', { name: /navigate to contact section/i }).click();
      await page.waitForTimeout(500);
      
      // Check email input has proper labeling
      const emailInput = page.getByPlaceholder(/enter your email/i);
      const ariaLabel = await emailInput.getAttribute('aria-label');
      expect(ariaLabel).toBeTruthy();
      
      // Check submit button has proper labeling
      const submitButton = page.getByRole('button', { name: /subscribe to newsletter/i });
      const buttonAriaLabel = await submitButton.getAttribute('aria-label');
      expect(buttonAriaLabel).toBeTruthy();
    });
  });
});
