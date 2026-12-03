// Lists the content that still blocks launch (Sprint 40). Reads the local
// placeholder lists, the published Sanity content and a few settings. Changes
// nothing and never prints secret values.
// Usage (project root): npm run content:check
import { sampleJobs } from '../src/content/careersPlaceholders.ts';
import { sampleInsights } from '../src/content/insightsPlaceholders.ts';
import { placeholderDownloads, screenshotPlaceholders } from '../src/content/productMedia.ts';
import { trustPlaceholders } from '../src/content/trustPlaceholders.ts';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production';
if (!projectId) throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID is missing in .env.local.');

const blockers = [];
const add = (area, count, text) => {
  if (count > 0) blockers.push(`${area}: ${text}`);
};

// Never shown online (src/config/deployment.ts), so not a launch blocker.
const hidden = [];
const addHidden = (area, count, text) => {
  if (count > 0) hidden.push(area + ': ' + text);
};

// ── Placeholders in the code ──────────────────────────────────────────────
const screenshots = Object.values(screenshotPlaceholders).reduce((sum, value) => sum + value, 0);
addHidden('Products', screenshots, `${screenshots} placeholder screenshots (productMedia.ts)`);
addHidden(
  'Downloads',
  placeholderDownloads.length,
  `${placeholderDownloads.length} placeholder PDFs (productMedia.ts)`,
);
addHidden(
  'Trust',
  trustPlaceholders.testimonials + trustPlaceholders.logos,
  'placeholder testimonials or logos (trustPlaceholders.ts)',
);
addHidden(
  'Careers',
  sampleJobs.length,
  `${sampleJobs.length} sample jobs (careersPlaceholders.ts)`,
);
addHidden(
  'Insights',
  sampleInsights.length,
  `${sampleInsights.length} sample posts (insightsPlaceholders.ts)`,
);

// ── Published Sanity content ──────────────────────────────────────────────
const url = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
url.searchParams.set(
  'query',
  `{
    "unapproved": *[defined(translation) && translation.ar != "approved"]._type,
    "legal": *[_type == "legalPage"]{ kind, reviewedAt, effectiveFrom },
    "samples": count(*[_id match "*sample*"])
  }`,
);
url.searchParams.set('perspective', 'published');
const response = await fetch(url);
if (!response.ok) throw new Error(`Sanity query failed (${response.status}).`);
const { result } = await response.json();

const perType = {};
for (const type of result.unapproved) perType[type] = (perType[type] ?? 0) + 1;
add(
  'Arabic',
  result.unapproved.length,
  `${result.unapproved.length} items not approved (${Object.entries(perType)
    .map(([type, count]) => `${type} ${count}`)
    .join(', ')})`,
);
add('Samples', result.samples, `${result.samples} sample documents in Sanity`);

for (const [kind, title] of [
  ['privacyPolicy', 'Privacy Policy'],
  ['termsAndConditions', 'Terms and Conditions'],
]) {
  const pages = result.legal.filter((page) => page.kind === kind);
  const reviewed = pages.find((page) => page.reviewedAt);
  if (pages.length === 0) blockers.push(`Legal: ${title} is not in Sanity yet`);
  else if (!reviewed) blockers.push(`Legal: ${title} has no review date`);
  else if (!reviewed.effectiveFrom) blockers.push(`Legal: ${title} has no effective date`);
}

// ── Settings in .env.local ────────────────────────────────────────────────
const settings = [];
const env = (name) => process.env[name]?.trim() ?? '';
if (env('SANITY_IMPORT_TOKEN')) settings.push('SANITY_IMPORT_TOKEN is still set: delete it.');
if (env('SHOW_ARABIC_DRAFTS') === 'true') {
  settings.push('SHOW_ARABIC_DRAFTS is true: local previews only, never on the live site.');
}
if (!env('NEXT_PUBLIC_WHATSAPP_NUMBER')) settings.push('No WhatsApp number: the button is hidden.');
if (!env('NEXT_PUBLIC_BOOKING_URL')) settings.push('No booking link: the fallback is shown.');
for (const [name, tool] of [
  ['NEXT_PUBLIC_GA_MEASUREMENT_ID', 'Google Analytics'],
  ['NEXT_PUBLIC_CLARITY_PROJECT_ID', 'Microsoft Clarity'],
  ['NEXT_PUBLIC_META_PIXEL_ID', 'Meta Pixel'],
]) {
  if (!env(name)) settings.push(tool + ' is off: ' + name + ' is set on the live site at launch.');
}

// ── Report ────────────────────────────────────────────────────────────────
const print = (title, lines) => {
  console.log(`\n${title}`);
  for (const line of lines) console.log(`  - ${line}`);
};

print(
  `Launch blockers found: ${blockers.length}`,
  blockers.length > 0 ? blockers : ['None found automatically.'],
);
if (hidden.length > 0) print('Hidden online until real content replaces them', hidden);
if (settings.length > 0) print('Settings to look at', settings);
print('Always check by hand', [
  'Legal company name, licence and address, once registered.',
  'A lawyer has reviewed both legal pages in both languages.',
  'The privacy policy in Sanity describes Google Analytics, Clarity and Meta Pixel.',
  'A fluent reader has reviewed the Arabic interface text (npm run review:arabic).',
  'Test enquiries and applications are deleted from Supabase.',
]);
