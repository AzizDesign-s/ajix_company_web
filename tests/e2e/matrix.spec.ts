import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Sprint 42: every page type in both languages and both themes, on desktop and
// mobile, plus screen widths, keyboard use and form errors. Automated checks
// find only part of the problems: see docs/ACCESSIBILITY_CHECKS.md.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const LOCALES = [
  { locale: 'en', dir: 'ltr' },
  { locale: 'ar', dir: 'rtl' },
] as const;
const THEMES = ['dark', 'light'] as const;
// 320px equals a 1280px window at 400% zoom, 640px equals 200% zoom.
const WIDTHS = [320, 640, 768, 1024, 1440];

const PAGES = [
  '',
  '/services',
  '/services/custom-software-development',
  '/products',
  '/products/crm',
  '/products/hrms',
  '/products/compare',
  '/work',
  '/work/apex-driveos',
  '/industries',
  '/industries/automotive',
  '/insights',
  '/insights/sample-bilingual-websites',
  '/about',
  '/careers',
  '/careers/sample-ui-ux-designer',
  '/careers/sample-frontend-developer',
  '/contact',
  '/book-appointment',
  '/search?q=crm',
  '/campaigns/sample-campaign',
  '/privacy-policy',
  '/terms-and-conditions',
];

// Animations are covered by motion.spec.ts; here they would only add waiting.
test.use({ reducedMotion: 'reduce' });

async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

// Scrolls through the whole page so every scroll reveal has fired.
async function revealWholePage(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForTimeout(300);
}

/** One short line per problem: the rule and the elements concerned. */
async function violations(page: Page, include?: string): Promise<string[]> {
  const builder = new AxeBuilder({ page }).withTags(WCAG_TAGS);
  const results = await (include ? builder.include(include) : builder).analyze();
  return results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(' | ')}`,
  );
}

// Runs in the page. Lists text and controls that stick out of the screen. The
// page never scrolls sideways, so such content would simply be cut off.
function contentOutsideScreen(): string[] {
  const width = document.documentElement.clientWidth;
  const found = new Set<string>();

  const isIgnored = (element: Element): boolean => {
    if (element.closest('[aria-hidden="true"], .sr-only, script, style, option')) return true;
    if (!element.checkVisibility()) return true;
    // Areas with their own scrollbar (the comparison table) are fine.
    let parent: Element | null = element;
    while (parent && parent !== document.body) {
      if (/auto|scroll/.test(getComputedStyle(parent).overflowX)) return true;
      parent = parent.parentElement;
    }
    return false;
  };
  const isOutside = (box: DOMRect) => box.width > 0 && (box.left < -1 || box.right > width + 1);

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent?.trim();
    const parent = node.parentElement;
    if (!text || !parent || isIgnored(parent)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (Array.from(range.getClientRects()).some(isOutside)) found.add(`text: ${text.slice(0, 60)}`);
  }

  for (const element of document.querySelectorAll('a, button, input, select, textarea')) {
    if (isIgnored(element) || !isOutside(element.getBoundingClientRect())) continue;
    const name = element.getAttribute('aria-label') ?? element.id ?? '';
    found.add(`${element.tagName.toLowerCase()}: ${name || element.textContent?.trim() || '?'}`);
  }
  return [...found];
}

test.describe('page, language and theme matrix', () => {
  for (const path of PAGES) {
    test(`${path || '/'} is accessible in every language and theme`, async ({ page }) => {
      test.setTimeout(180_000);
      let current = '';
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(`${current}: ${error.message}`));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(`${current}: ${message.text()}`);
      });

      for (const { locale, dir } of LOCALES) {
        for (const theme of THEMES) {
          current = `${locale} ${theme}`;
          await page.emulateMedia({ colorScheme: theme });
          await gotoHydrated(page, `/${locale}${path}`);

          const html = page.locator('html');
          await expect.soft(html, current).toHaveAttribute('lang', locale);
          await expect.soft(html, current).toHaveAttribute('dir', dir);
          await expect.soft(html, current).toHaveAttribute('data-theme', theme);
          await expect.soft(page.locator('main h1'), current).toHaveCount(1);

          await revealWholePage(page);
          expect.soft(await violations(page), current).toEqual([]);
        }
      }
      expect(errors).toEqual([]);
    });
  }
});

test.describe('screen widths', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'The widths are set by the test itself.');
  });

  for (const path of PAGES) {
    test(`${path || '/'} shows all content from 320px to 1440px`, async ({ page }) => {
      test.setTimeout(120_000);
      for (const { locale } of LOCALES) {
        await gotoHydrated(page, `/${locale}${path}`);
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 });
          await page.waitForTimeout(200);
          const outside = await page.evaluate(contentOutsideScreen);
          expect.soft(outside, `${locale} ${width}px`).toEqual([]);
        }
      }
    });
  }
});

async function focusInfo(page: Page) {
  return page.evaluate(() => {
    const element = document.activeElement;
    if (!element || element === document.body || element === document.documentElement) return null;

    const header = document.querySelector('[data-testid="site-header"]');
    const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
    const isSkipLink = element.getAttribute('href') === '#main-content';
    const box = element.getBoundingClientRect();
    const isFixed = isSkipLink || (header?.contains(element) ?? false);
    // Radio cards show the focus ring on their label.
    const hasRing = [element, element.closest('label')].some((item) => {
      if (!item) return false;
      const style = getComputedStyle(item);
      return style.boxShadow !== 'none' || style.outlineStyle !== 'none';
    });
    const name = element.getAttribute('aria-label') || element.textContent?.trim() || element.id;

    return {
      name: `${element.tagName.toLowerCase()}: ${name.slice(0, 60)}`,
      isSkipLink,
      isHidden: !isFixed && (box.bottom <= headerBottom || box.top >= window.innerHeight),
      hasRing,
    };
  });
}

test.describe('keyboard', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'Keyboard checks run once, on desktop.');
  });

  for (const path of ['/en', '/en/contact', '/ar/products/crm']) {
    test(`focus is always visible on ${path}, forwards and backwards`, async ({ page }) => {
      test.setTimeout(120_000);
      await gotoHydrated(page, path);

      for (const key of ['Tab', 'Shift+Tab']) {
        const problems: string[] = [];
        let visited = 0;
        for (let step = 0; step < 250; step += 1) {
          await page.keyboard.press(key);
          const info = await focusInfo(page);
          if (!info) continue;
          // The skip link is first: reaching it again means a full round.
          if (info.isSkipLink && visited > 0) break;
          visited += 1;
          if (info.isHidden) problems.push(`hidden: ${info.name}`);
          if (!info.hasRing) problems.push(`no focus ring: ${info.name}`);
        }
        expect(visited, key).toBeGreaterThan(15);
        expect(problems, key).toEqual([]);
      }
    });
  }

  test('the skip link is first and jumps over the navigation', async ({ page }) => {
    await gotoHydrated(page, '/en/contact');
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main-content$/);

    await page.keyboard.press('Tab');
    const inMain = await page.evaluate(
      () => document.querySelector('main')?.contains(document.activeElement) ?? false,
    );
    expect(inMain).toBe(true);
  });

  test('moving a deal in the CRM illustration keeps keyboard focus', async ({ page }) => {
    await gotoHydrated(page, '/en/products/crm');
    const demo = page.getByRole('group', { name: 'Sales pipeline (illustration)' });
    const forward = demo.getByRole('button', { name: 'Move Sample deal A forward' });
    await forward.focus();
    await page.keyboard.press('Enter');
    await expect(demo.getByRole('region', { name: 'Contacted' })).toContainText('Sample deal A');
    await expect(forward).toBeFocused();

    // In the last column "forward" is disabled, so focus moves to "back".
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(demo.getByRole('region', { name: 'Won' })).toContainText('Sample deal A');
    await expect(demo.locator('[data-deal="a"] button').first()).toBeFocused();
  });
});

test.describe('forms, menu and reduced motion', () => {
  test('required fields are announced as required', async ({ page }) => {
    await page.goto('/en/contact');
    await expect(page.locator('#contact-email')).toHaveAttribute('aria-required', 'true');
    await expect(page.locator('#contact-service')).toHaveAttribute('aria-required', 'true');
    await expect(page.locator('#contact-phone')).not.toHaveAttribute('aria-required', 'true');
  });

  for (const { locale } of LOCALES) {
    for (const theme of THEMES) {
      test(`contact form errors are accessible (${locale}, ${theme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme });
        await gotoHydrated(page, `/${locale}/contact`);
        await page.locator('main form button[type="submit"]').click();
        await expect(page.locator('#contact-fullName')).toBeFocused();
        await expect(page.locator('#contact-fullName')).toHaveAttribute('aria-invalid', 'true');
        await page.waitForTimeout(300);
        expect(await violations(page, 'main')).toEqual([]);
      });
    }
  }

  for (const theme of THEMES) {
    test(`mobile menu with a current page is accessible (${theme})`, async ({ page, isMobile }) => {
      test.skip(!isMobile, 'The menu is for screens below 1024px.');
      await page.emulateMedia({ colorScheme: theme });
      await gotoHydrated(page, '/en/work');
      await page.getByRole('button', { name: 'Open menu' }).click();
      const menu = page.getByRole('dialog', { name: 'Site menu' });
      await expect(menu.locator('[aria-current="page"]')).toBeVisible();
      await page.waitForTimeout(300);
      expect(await violations(page, 'dialog[open]')).toEqual([]);
    });
  }

  test('reduced motion also removes animation delays', async ({ page }) => {
    await page.goto('/en');
    const heroDelay = await page
      .locator('.hero-reveal')
      .last()
      .evaluate((element) => getComputedStyle(element).animationDelay);
    expect(parseFloat(heroDelay)).toBe(0);
    const cardDelay = await page
      .locator('.reveal-stagger > div')
      .last()
      .evaluate((element) => getComputedStyle(element).transitionDelay);
    expect(parseFloat(cardDelay)).toBe(0);
  });
});
