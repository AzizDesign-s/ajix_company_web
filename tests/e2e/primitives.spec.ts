import { expect, test } from '@playwright/test';

const PREVIEW = '/en/design-system';

test.describe('accessibility primitives', () => {
  test('skip link is the first focusable element and becomes visible', async ({ page }) => {
    await page.goto('/en');
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main-content$/);
  });

  test('dialog closes on Escape and returns focus to the opener', async ({ page }) => {
    await page.goto(PREVIEW);
    const opener = page.getByTestId('dialog-open');
    await opener.click();

    const dialog = page.getByRole('dialog', { name: 'Sample dialog' });
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('dialog close button closes the dialog', async ({ page }) => {
    await page.goto(PREVIEW);
    await page.getByTestId('dialog-open').click();

    const dialog = page.getByRole('dialog', { name: 'Sample dialog' });
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
  });

  test('dialog close button sits on the start side in Arabic (RTL)', async ({ page }) => {
    await page.goto('/ar/design-system');
    await page.getByTestId('dialog-open').click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const dialogBox = await dialog.boundingBox();
    const closeBox = await dialog.getByRole('button').first().boundingBox();
    expect(dialogBox).not.toBeNull();
    expect(closeBox).not.toBeNull();

    if (dialogBox && closeBox) {
      const dialogCenter = dialogBox.x + dialogBox.width / 2;
      const closeCenter = closeBox.x + closeBox.width / 2;
      expect(closeCenter).toBeLessThan(dialogCenter);
    }
  });

  test('field errors are linked to their control', async ({ page }) => {
    await page.goto(PREVIEW);
    const email = page.getByLabel(/Work email/);
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAttribute(
      'aria-describedby',
      'preview-email-hint preview-email-error',
    );
    await expect(page.locator('#preview-email-error')).toHaveText(
      'Enter a valid work email address.',
    );
  });
});
