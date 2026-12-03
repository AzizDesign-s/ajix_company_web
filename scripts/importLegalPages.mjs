// Copies the two DRAFT legal pages into the company Sanity project, so they
// can be corrected there and given a review date (Sprint 40). Existing
// documents are never changed. No review date is set by this script.
//
//   npm run cms:legal:check   shows what would be imported (no token needed)
//   npm run cms:legal         imports missing pages (needs SANITY_IMPORT_TOKEN)
import { legalPages } from '../src/content/legalPages.ts';

const API_VERSION = '2025-02-19';
const PORTFOLIO_PROJECT_ID = 'w5fmyzqc';

const write = process.argv.includes('--write');
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production';
const token = process.env.SANITY_IMPORT_TOKEN?.trim();

if (!projectId) throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID is missing in .env.local.');
if (projectId === PORTFOLIO_PROJECT_ID) {
  throw new Error('This is the portfolio project. Use the company Sanity project.');
}
if (write && !token) throw new Error('SANITY_IMPORT_TOKEN is missing in .env.local.');

const documents = legalPages.map((page) => ({
  _id: page._id,
  _type: page._type,
  kind: page.kind,
  slug: { _type: 'slug', ...page.slug },
  title: { _type: 'localeString', ...page.title },
  body: { _type: 'localeBlockContent', ...page.body },
  translation: { _type: 'translationStatus', ...page.translation },
}));

console.log(`Project ${projectId}, dataset "${dataset}"`);
for (const document of documents) console.log(`- ${document.title.en} (${document._id})`);

if (!write) {
  console.log('Check only: nothing was sent to Sanity.');
} else {
  const response = await fetch(
    `https://${projectId}.api.sanity.io/v${API_VERSION}/data/mutate/${dataset}?returnIds=true&visibility=sync`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mutations: documents.map((document) => ({ createIfNotExists: document })),
      }),
    },
  );
  if (!response.ok) {
    throw new Error(`Sanity request failed (${response.status}): ${await response.text()}`);
  }
  const { results } = await response.json();
  const created = results.filter((item) => item.operation === 'create').length;
  console.log(`Done. Created ${created}; left unchanged ${documents.length - created}.`);
}
