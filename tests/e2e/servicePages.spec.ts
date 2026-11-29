import { expect, test } from '@playwright/test';

const PAGES = [
  {
    slug: 'custom-software-development',
    name: 'Custom Software Development',
    overview: 'We design and build software around the way your business works',
    firstDeliverable: 'Requirements analysis and solution design',
    firstStep: 'Workshop to map your processes and requirements',
    firstQuestion: 'How long does a custom software project take?',
  },
  {
    slug: 'custom-website-solutions',
    name: 'Custom Website Solutions',
    overview: 'We design and develop corporate websites that present your brand clearly',
    firstDeliverable: 'Website strategy and sitemap',
    firstStep: 'Discovery and sitemap',
    firstQuestion: 'Can you build our website in English and Arabic?',
  },
  {
    slug: 'ui-ux-product-design',
    name: 'UI/UX & Product Design',
    overview:
      'We design digital products and interfaces that are clear, consistent and easy to use',
    firstDeliverable: 'User research and stakeholder interviews',
    firstStep: 'Research and discovery',
    firstQuestion: 'Can you redesign an existing product?',
  },
  {
    slug: 'digital-marketing',
    name: 'Digital Marketing',
    overview: 'We plan and run digital marketing that helps the right businesses find you',
    firstDeliverable: 'Marketing strategy and channel plan',
    firstStep: 'Review of your business, audience and goals',
    firstQuestion: 'Which channels do you work with?',
  },
  {
    slug: 'corporate-graphic-design',
    name: 'Corporate Graphic Design',
    overview: 'We create corporate visuals that keep your brand consistent',
    firstDeliverable: 'Logo and brand identity design',
    firstStep: 'Brief and brand review',
    firstQuestion: 'Can you work with our existing brand guidelines?',
  },
] as const;

test.describe('approved service content (Sprints 18–19)', () => {
  for (const item of PAGES) {
    test(`${item.slug} shows overview, deliverables, process and FAQs`, async ({ page }) => {
      await page.goto(`/en/services/${item.slug}`);
      const main = page.getByRole('main');

      await expect(main.getByRole('region', { name: 'Overview' })).toContainText(item.overview);

      const deliverables = main.getByRole('region', { name: 'What you get' }).getByRole('listitem');
      await expect(deliverables).toHaveCount(7);
      await expect(deliverables.first()).toHaveText(item.firstDeliverable);

      const steps = main.getByRole('region', { name: 'How we deliver it' }).getByRole('listitem');
      await expect(steps).toHaveCount(5);
      await expect(steps.first()).toContainText(item.firstStep);

      const faq = main.getByRole('region', { name: `Questions about ${item.name}` });
      await expect(faq.locator('details')).toHaveCount(3);
      await expect(faq.locator('summary').first()).toContainText(item.firstQuestion);
    });
  }

  test('FAQ answers open on the service page', async ({ page }) => {
    await page.goto('/en/services/custom-website-solutions');
    const faq = page
      .getByRole('main')
      .getByRole('region', { name: 'Questions about Custom Website Solutions' });
    const item = faq.locator('details').nth(1);
    await item.locator('summary').click();
    await expect(item).toHaveAttribute('open', '');
    await expect(item).toContainText('We set up a content management system');
  });

  test('Arabic custom software page shows the Arabic content', async ({ page }) => {
    await page.goto('/ar/services/custom-software-development');
    const main = page.getByRole('main');
    await expect(
      main.getByRole('region', { name: 'ما الذي ستحصل عليه' }).getByRole('listitem').first(),
    ).toHaveText('تحليل المتطلبات وتصميم الحل');
    await expect(
      main.getByRole('region', { name: 'كيف ننفّذها' }).getByRole('listitem'),
    ).toHaveCount(5);
  });
});
