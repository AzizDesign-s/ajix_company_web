// One-time import of approved local content into the company Sanity project
// (Sprint 37). Sample jobs, sample posts and placeholder files are skipped.
// Only missing documents are created, so Studio edits are never overwritten.
//
//   npm run cms:import:check   lists what would be imported (no token needed)
//   npm run cms:import         uploads images and publishes the documents
//
// Needs Node 22.6+ and, for the import, SANITY_IMPORT_TOKEN in .env.local.
// Delete the token afterwards.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sampleJobs } from '../src/content/careersPlaceholders.ts';
import { caseStudies } from '../src/content/caseStudies.ts';
import { clientLogos } from '../src/content/clientLogos.ts';
import { downloads } from '../src/content/downloads.ts';
import { industryContent } from '../src/content/industries.ts';
import { insights } from '../src/content/insights.ts';
import { sampleInsights } from '../src/content/insightsPlaceholders.ts';
import { jobs } from '../src/content/jobs.ts';
import { products } from '../src/content/products.ts';
import { serviceFaqs, services } from '../src/content/services.ts';
import { team } from '../src/content/team.ts';
import { testimonials } from '../src/content/testimonials.ts';

const API_VERSION = '2025-02-19';
const PORTFOLIO_PROJECT_ID = 'w5fmyzqc';
const CONTENT_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const write = process.argv.includes('--write');
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production';
const token = process.env.SANITY_IMPORT_TOKEN?.trim();

if (!projectId) throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID is missing in .env.local.');
if (projectId === PORTFOLIO_PROJECT_ID) {
  throw new Error('This is the portfolio project. Use the company Sanity project.');
}
if (write && !token) throw new Error('SANITY_IMPORT_TOKEN is missing in .env.local.');

const documents = [
  ...serviceFaqs,
  ...services,
  ...products,
  ...industryContent,
  ...caseStudies.filter((item) => item.publicationApproved),
  ...insights.filter((item) => item.publicationApproved && !sampleInsights.includes(item._id)),
  ...jobs.filter((item) => !sampleJobs.includes(item._id)),
  ...team.filter((item) => item.consentConfirmed),
  ...testimonials.filter((item) => item.consentConfirmed),
];
const importedIds = new Set(documents.map((item) => item._id));
/** Local image path -> Sanity asset id. */
const assetIds = new Map();

// ── Field converters (local contract shape -> Studio schema shape) ────────
const localized = (type) => (value) => ({ _type: type, ...value });
const string = localized('localeString');
const text = localized('localeText');
const rich = localized('localeBlockContent');

const list = (convert) => (items, field) =>
  items.map((item, index) => ({ _key: `${field}-${index}`, ...convert(item) }));

// Links to items that are not imported (e.g. placeholder brochures) are dropped.
const reference = (value) =>
  importedIds.has(value._ref) ? { _type: 'reference', _ref: value._ref } : undefined;
const references = (items, field) =>
  items
    .filter((item) => importedIds.has(item._ref))
    .map((item) => ({ _key: `${field}-${item._ref}`, ...reference(item) }));

const image = (value) => ({
  _type: 'imageWithAlt',
  asset: { _type: 'reference', _ref: assetIds.get(value.assetRef) },
  alt: string(value.alt),
});

const modules = (items) =>
  items.map((item) => ({
    ...item,
    _type: 'productModule',
    name: string(item.name),
    description: text(item.description),
  }));

const outcomes = (items) =>
  items.map((item) => ({ ...item, _type: 'outcome', label: string(item.label) }));

const COMMON = {
  slug: (value) => ({ _type: 'slug', ...value }),
  translation: (value) => ({ _type: 'translationStatus', ...value }),
};

const FIELDS = {
  faq: { question: string, answer: rich },
  service: {
    title: string,
    summary: text,
    body: rich,
    deliverables: list(string),
    processSteps: list(string),
    faqs: references,
    relatedCaseStudies: references,
  },
  product: {
    name: string,
    tagline: string,
    summary: text,
    bestFor: string,
    helpsYou: string,
    body: rich,
    modules,
    screenshots: list(image),
    brochure: reference,
    faqs: references,
  },
  industry: {
    title: string,
    summary: text,
    body: rich,
    relatedServices: references,
    relatedProducts: references,
    relatedCaseStudies: references,
  },
  caseStudy: {
    title: string,
    summary: text,
    body: rich,
    coverImage: image,
    services: references,
    industries: references,
    outcomes,
  },
  insight: { title: string, excerpt: text, body: rich, coverImage: image },
  job: { title: string, location: string, summary: text, body: rich },
  teamMember: { name: string, role: string, photo: image },
  testimonial: { quote: text, personRole: string },
};

function convert(document) {
  const converters = { ...COMMON, ...FIELDS[document._type] };
  return Object.fromEntries(
    Object.entries(document)
      .filter(([field, value]) => field !== '_updatedAt' && value !== undefined)
      .map(([field, value]) => [
        field,
        converters[field] ? converters[field](value, field) : value,
      ]),
  );
}

// ── Sanity HTTP API ───────────────────────────────────────────────────────
async function sanityPost(pathname, contentType, body) {
  const url = `https://${projectId}.api.sanity.io/v${API_VERSION}/${pathname}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': contentType },
    body,
  });
  if (!response.ok) {
    throw new Error(`Sanity request failed (${response.status}): ${await response.text()}`);
  }
  return response.json();
}

function collectImages(value, found = new Set()) {
  if (value && typeof value === 'object') {
    if (typeof value.assetRef === 'string') found.add(value.assetRef);
    Object.values(value).forEach((child) => collectImages(child, found));
  }
  return found;
}

async function uploadImage(assetRef) {
  const contentType = CONTENT_TYPES[path.extname(assetRef).toLowerCase()];
  if (!contentType) throw new Error(`Unsupported image type: ${assetRef}`);
  const bytes = await readFile(path.join(process.cwd(), 'public', assetRef));
  const filename = encodeURIComponent(path.basename(assetRef));
  const result = await sanityPost(
    `assets/images/${dataset}?filename=${filename}`,
    contentType,
    bytes,
  );
  assetIds.set(assetRef, result.document._id);
  console.log(`Uploaded ${assetRef}`);
}

// ── Run ───────────────────────────────────────────────────────────────────
const images = [...collectImages(documents)];
const counts = {};
for (const { _type } of documents) counts[_type] = (counts[_type] ?? 0) + 1;

console.log(`Project ${projectId}, dataset "${dataset}"`);
console.table(counts);
console.log(`Documents: ${documents.length}. Images: ${images.length}.`);
console.log(
  `Not imported: ${jobs.filter((item) => !importedIds.has(item._id)).length} sample jobs, ` +
    `${insights.filter((item) => !importedIds.has(item._id)).length} sample posts, ` +
    `${downloads.length} PDF files and ${clientLogos.length} logos (add real ones in the Studio).`,
);

if (!write) {
  console.log('Check only: nothing was sent to Sanity.');
} else {
  for (const assetRef of images) await uploadImage(assetRef);
  // One transaction: either every missing document is created or none is.
  const result = await sanityPost(
    `data/mutate/${dataset}?returnIds=true&visibility=sync`,
    'application/json',
    JSON.stringify({
      mutations: documents.map((document) => ({ createIfNotExists: convert(document) })),
    }),
  );
  const created = result.results.filter((item) => item.operation === 'create').length;
  console.log(
    `Done. Created ${created}; left unchanged ${documents.length - created} existing documents.`,
  );
}
