// Creates a side-by-side English/Arabic spreadsheet for a fluent reviewer:
// all interface text plus every Sanity item whose Arabic is not approved yet.
// Usage (project root): npm run review:arabic
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT_FILE = path.join(process.cwd(), '.data', 'review', 'arabic-review.csv');
const HEADER = ['Area', 'Item', 'English', 'Arabic (draft)', 'Corrected Arabic', 'Comment'];

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production';
if (!projectId) throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID is missing in .env.local.');

const rows = [];

// ── Sanity content ────────────────────────────────────────────────────────
function plainText(value) {
  if (!Array.isArray(value)) return value ?? '';
  return value
    .map((block) => (block.children ?? []).map((child) => child.text ?? '').join(''))
    .join('\n');
}

function collect(value, field, area) {
  if (value === null || typeof value !== 'object') return;
  if (typeof value.en === 'string' || Array.isArray(value.en)) {
    const english = plainText(value.en);
    if (english) rows.push([area, field, english, plainText(value.ar)]);
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    const name = Array.isArray(value) ? `${field} ${Number(key) + 1}` : `${field} ${key}`.trim();
    collect(child, name, area);
  }
}

const url = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
url.searchParams.set(
  'query',
  '*[defined(translation) && translation.ar != "approved"] | order(_type asc, _id asc)',
);
url.searchParams.set('perspective', 'published');
const response = await fetch(url);
if (!response.ok) throw new Error(`Sanity query failed (${response.status}).`);
const { result: documents } = await response.json();

for (const document of documents) {
  const title = document.title?.en ?? document.name?.en ?? document.question?.en ?? document._id;
  collect(document, '', `Content: ${document._type}: ${title}`);
}
const contentRows = rows.length;

// ── Interface text (menus, buttons, forms, emails) ────────────────────────
async function messages(locale) {
  return JSON.parse(await readFile(path.join(process.cwd(), 'messages', `${locale}.json`), 'utf8'));
}

function compare(english, arabic, key = '') {
  for (const [name, value] of Object.entries(english)) {
    const fullKey = key ? `${key}.${name}` : name;
    if (typeof value === 'string') rows.push(['Interface', fullKey, value, arabic[name]]);
    else compare(value, arabic[name], fullKey);
  }
}
compare(await messages('en'), await messages('ar'));

// ── CSV (UTF-8 with BOM so Excel shows Arabic correctly) ──────────────────
const cell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
const csv = [HEADER, ...rows.map((row) => [...row, '', ''])]
  .map((row) => row.map(cell).join(','))
  .join('\r\n');

await mkdir(path.dirname(OUT_FILE), { recursive: true });
await writeFile(OUT_FILE, `\uFEFF${csv}`);
console.log(`Content texts: ${contentRows} (from ${documents.length} items)`);
console.log(`Interface texts: ${rows.length - contentRows}`);
console.log(`Created ${path.relative(process.cwd(), OUT_FILE)}`);
