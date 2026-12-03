// Checks a running version of the site from the outside (Sprint 44). It only
// reads pages, sends no forms and changes nothing.
// Usage: npm run launch:check
//   Without CHECK_URL it checks http://localhost:3000 (npm run launch:preview).
//   For an online version, set CHECK_URL to its address first.
import { legacyRedirects } from '../src/config/legacyRedirects.ts';
import { placeholderDownloads } from '../src/content/productMedia.ts';

const LIVE_URL = 'https://ajixtech.com';
const target = (process.env.CHECK_URL?.trim() || 'http://localhost:3000').replace(/\/+$/, '');
const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(target);
// The local launch preview pretends to be the live site.
const isLive = isLocal || target === LIVE_URL;
const expectedOrigin = isLocal ? LIVE_URL : target;

const problems = [];
let passed = 0;

function check(ok, text) {
  if (ok) passed += 1;
  else problems.push(text);
}

async function request(address, method = 'GET') {
  const url = address.startsWith('http') ? address : `${target}${address}`;
  try {
    const response = await fetch(url, {
      method,
      redirect: 'manual',
      signal: AbortSignal.timeout(30_000),
    });
    return {
      status: response.status,
      headers: response.headers,
      body: await response.text(),
    };
  } catch {
    return { status: 0, headers: new Headers(), body: '' };
  }
}

const isHidden = (html) => /<meta name="robots" content="[^"]*noindex/.test(html);
const locationPath = (response) =>
  new URL(response.headers.get('location') ?? '/?missing', target).pathname;

const home = await request('/en');
if (home.status === 0) {
  console.error(`No answer from ${target}. Is the site running?`);
  process.exit(1);
}

// ── Pages and addresses ───────────────────────────────────────────────────
const root = await request('/');
check(
  root.status >= 300 && root.status < 400 && /^\/(en|ar)$/.test(locationPath(root)),
  `/ does not lead to /en or /ar (${root.status})`,
);

for (const path of [
  '/en',
  '/ar',
  '/en/services',
  '/en/products/crm',
  '/ar/products/hrms',
  '/en/work',
  '/en/about',
  '/en/careers',
  '/en/insights',
  '/en/contact',
  '/ar/book-appointment',
]) {
  const page = await request(path);
  check(page.status === 200, `${path} answers with ${page.status} instead of 200`);
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(page.body)?.[1] ?? '';
  check(
    canonical === expectedOrigin || canonical.startsWith(`${expectedOrigin}/`),
    `${path} names the wrong main address: ${canonical || 'none'}`,
  );
  check(!page.body.includes('data-placeholder'), `${path} still shows placeholders`);
  if (!isLive) check(isHidden(page.body), `${path} is visible to search engines`);
  else if (path !== '/en/insights') {
    check(!isHidden(page.body), `${path} is hidden from search engines`);
  }
}

// ── Samples and previews ──────────────────────────────────────────────────
for (const path of [
  '/en/design-system',
  '/en/design-system/cookie-consent',
  '/en/design-system/error-page',
  '/en/careers/sample-ui-ux-designer',
  '/en/insights/sample-bilingual-websites',
  '/en/campaigns/sample-campaign',
]) {
  const { status } = await request(path);
  check(status === 404, `${path} must not exist online (${status})`);
}

for (const [id, path, file] of [
  ['download-company-profile', '/en/about', '/downloads/company-profile.pdf'],
  ['download-crm-brochure', '/en/products/crm', '/brochures/crm-brochure.pdf'],
  ['download-hrms-brochure', '/en/products/hrms', '/brochures/hrms-brochure.pdf'],
]) {
  if (!placeholderDownloads.includes(id)) continue;
  const { body } = await request(path);
  check(!body.includes(file), `${path} links to the placeholder PDF ${file}`);
}

// ── Old portfolio links ───────────────────────────────────────────────────
for (const { source, destination } of legacyRedirects) {
  const response = await request(source);
  check(
    response.status === 301 && locationPath(response) === destination,
    `Old link ${source} does not lead to ${destination} (${response.status})`,
  );
}
for (const destination of new Set(legacyRedirects.map((item) => item.destination))) {
  const { status } = await request(destination);
  check(status === 200, `${destination}, the target of an old link, answers with ${status}`);
}
const oldCv = await request('/resume/resume.pdf');
check(oldCv.status === 410, `The old CV answers with ${oldCv.status} instead of 410`);

// ── Security ──────────────────────────────────────────────────────────────
const policy = home.headers.get('content-security-policy') ?? '';
check(policy.includes("default-src 'self'"), 'The content security policy is missing');
check(!policy.includes('unsafe-eval'), 'The security policy is the development version');
check(home.headers.get('x-frame-options') === 'DENY', 'X-Frame-Options is missing');
check(home.headers.get('x-content-type-options') === 'nosniff', 'nosniff is missing');
if (target.startsWith('https://')) {
  check(home.headers.has('strict-transport-security'), 'The https-only header is missing');
}
for (const [method, path] of [
  ['GET', '/api/internal/outbox'],
  ['POST', '/api/internal/outbox'],
  ['POST', '/api/internal/test-alert'],
  ['POST', '/api/revalidate'],
]) {
  const { status } = await request(path, method);
  check(status === 401, `${method} ${path} without a secret answers ${status} instead of 401`);
}

// ── Search engines ────────────────────────────────────────────────────────
const robots = await request('/robots.txt');
const announced = robots.body.includes(`Sitemap: ${expectedOrigin}/sitemap.xml`);
check(announced === isLive, `robots.txt ${isLive ? 'does not announce' : 'announces'} the sitemap`);

const sitemap = await request('/sitemap.xml');
const urls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
check(urls.length > 20, `The sitemap lists only ${urls.length} pages`);
for (const address of urls) {
  const url = new URL(address);
  check(url.origin === expectedOrigin, `The sitemap lists a wrong address: ${address}`);
  const page = await request(url.pathname);
  check(page.status === 200, `${url.pathname} is in the sitemap but answers ${page.status}`);
  if (isLive) {
    check(!isHidden(page.body), `${url.pathname} is in the sitemap but hidden from search engines`);
  }
}

if (isLive) {
  for (const path of ['/en/privacy-policy', '/en/terms-and-conditions']) {
    const page = await request(path);
    check(
      page.status === 200 && !isHidden(page.body),
      `${path} is still a draft without a lawyer's review date`,
    );
  }
}

// ── Domain ────────────────────────────────────────────────────────────────
if (target === LIVE_URL) {
  for (const address of ['http://ajixtech.com/en', 'https://www.ajixtech.com/en']) {
    const response = await request(address);
    const location = response.headers.get('location') ?? '';
    check(
      response.status >= 300 && response.status < 400 && location.startsWith(`${LIVE_URL}/`),
      `${address} does not lead to ${LIVE_URL} (${response.status})`,
    );
  }
}

console.log(`Checked: ${target}${isLocal ? ' (as the live site)' : ''}`);
console.log(`Passed: ${passed}`);
console.log(`Problems: ${problems.length}`);
for (const problem of problems) console.log(`  - ${problem}`);
if (problems.length > 0) process.exitCode = 1;
