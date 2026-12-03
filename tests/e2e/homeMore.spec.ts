import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const INDUSTRIES = [
  ['Automotive', '/en/industries/automotive'],
  ['Real Estate & Property', '/en/industries/real-estate'],
  ['Hospitality', '/en/industries/hospitality'],
  ['Retail', '/en/industries/retail'],
  ['Interior Design', '/en/industries/interior-design'],
] as const;

test.describe('homepage industries, work, process and technology', () => {
  test('industries section links to the five confirmed sectors', async ({ page }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: 'Solutions for your industry' });
    await expect(section.getByRole('heading', { level: 3 })).toHaveText(
      INDUSTRIES.map(([name]) => name),
    );
    for (const [name, href] of INDUSTRIES) {
      await expect(section.getByRole('link', { name: new RegExp(`^${name}`) })).toHaveAttribute(
        'href',
        href,
      );
    }
    await expect(section.getByRole('link', { name: 'View all industries' })).toHaveAttribute(
      'href',
      '/en/industries',
    );
  });

  test('Our Work shows three approved case studies', async ({ page }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: 'Selected work' });
    await expect(section.getByRole('heading', { level: 3 })).toHaveCount(3);
    await expect(section.locator('a[href="/en/work"]')).toHaveCount(1);
  });

  test('process lists the four confirmed steps in order', async ({ page }) => {
    await page.goto('/en');
    const section = page.getByRole('region', { name: 'A clear process from idea to launch' });
    await expect(section.getByRole('listitem')).toHaveCount(4);
    await expect(section.getByRole('heading', { level: 3 })).toHaveText([
      'Discover',
      'Design',
      'Build',
      'Launch & support',
    ]);
  });

  test('technology section lists the confirmed stack as text', async ({ page }) => {
    await page.goto('/en');
    const list = page
      .getByRole('region', { name: 'Built with modern, proven technologies' })
      .getByRole('list', { name: 'Technologies' });
    await expect(list.getByRole('listitem')).toHaveText([
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'Figma',
      'Sanity',
    ]);
  });

  test('Arabic industry links keep the /ar prefix', async ({ page }) => {
    await page.goto('/ar');
    await expect(
      page.getByRole('main').locator('a[href="/ar/industries/real-estate"]'),
    ).toHaveCount(1);
  });

  test('revealed sections have no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    for (const id of ['home-industries-title', 'home-process-title', 'home-technology-title']) {
      await page.locator(`section[aria-labelledby="${id}"]`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    }
    await page.waitForTimeout(1200);
    const results = await new AxeBuilder({ page })
      .include('section[aria-labelledby="home-industries-title"]')
      .include('section[aria-labelledby="home-process-title"]')
      .include('section[aria-labelledby="home-technology-title"]')
      .withTags(WCAG_TAGS)
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
