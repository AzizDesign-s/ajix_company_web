import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Scrolls through the whole page so every scroll reveal has fired.
async function revealWholePage(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForTimeout(1500);
}

test.describe('homepage (complete)', () => {
  test('sections appear in the approved order', async ({ page }) => {
    await page.goto('/en');
    await expect(page.getByRole('main').locator('h2')).toHaveText([
      'Software products for growing businesses',
      'Services that cover the full digital journey',
      'Solutions for your industry',
      'A clear process from idea to launch',
      'Built with modern, proven technologies',
      'Why work with AjiX Technologies',
      'Frequently asked questions',
      'Have a project in mind?',
    ]);
  });

  test('why section shows the four confirmed pillars', async ({ page }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: 'Why work with AjiX Technologies' });
    await expect(section.getByRole('heading', { level: 3 })).toHaveText([
      'One team, end to end',
      'English and Arabic',
      'Our own products',
      'A clear, collaborative process',
    ]);
  });

  test('FAQ items expand with the keyboard and link to the right places', async ({ page }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: 'Frequently asked questions' });
    const items = section.locator('details');
    await expect(items).toHaveCount(5);

    const quoteItem = items.nth(1);
    await quoteItem.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(quoteItem).toHaveAttribute('open', '');
    await expect(quoteItem.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '/en/contact',
    );
    await expect(quoteItem.getByRole('link', { name: 'hello@ajixtech.com' })).toHaveAttribute(
      'href',
      'mailto:hello@ajixtech.com',
    );

    await expect(items.nth(2).locator('a')).toHaveAttribute('href', '/en/book-appointment');
    await expect(items.nth(4).locator('a')).toHaveAttribute(
      'href',
      '/en/services/custom-software-development',
    );
  });

  test('Insights and Our Work stay hidden without published content', async ({ page }) => {
    await page.goto('/en');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Latest insights' })).toHaveCount(0);
    await expect(main.getByRole('heading', { name: 'Selected work' })).toHaveCount(0);
  });

  test('final CTA closes the page with Get a Quote and Book Appointment', async ({ page }) => {
    await page.goto('/en');
    const cta = page.getByRole('main').locator('section').last();
    await expect(cta.getByRole('heading', { level: 2 })).toHaveText('Have a project in mind?');
    await expect(cta.getByRole('link', { name: 'Get a Quote' })).toHaveAttribute(
      'href',
      '/en/contact',
    );
    await expect(cta.getByRole('link', { name: 'Book Appointment' })).toHaveAttribute(
      'href',
      '/en/book-appointment',
    );
  });

  for (const theme of ['dark', 'light'] as const) {
    test(`whole revealed homepage has no WCAG 2.2 AA violations (${theme})`, async ({ page }) => {
      await page.goto('/en');
      await page.evaluate(
        (value) => document.documentElement.setAttribute('data-theme', value),
        theme,
      );
      await revealWholePage(page);
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test('Arabic homepage renders the FAQ in Arabic, right-to-left', async ({ page }) => {
    await page.goto('/ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const section = page.getByRole('region', { name: 'الأسئلة الشائعة' });
    await expect(section.locator('details')).toHaveCount(5);
  });
});
