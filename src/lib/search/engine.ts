// Pure search engine (Sprint 32): normalisation, tokenising and scoring.
// No Node or browser APIs, so it can be unit-tested or moved to a client.

export type SearchResultType =
  'page' | 'service' | 'product' | 'caseStudy' | 'industry' | 'insight' | 'job';

export interface SearchDocument {
  id: string;
  type: SearchResultType;
  href: string;
  title: string;
  summary: string;
  /** Extra searchable text (body, modules, FAQs…); never displayed. */
  body: string;
  /** 'en' when the title (or summary) is English text on an Arabic page. */
  titleLang?: 'en';
  summaryLang?: 'en';
}

export interface PreparedDocument {
  doc: SearchDocument;
  title: string[];
  summary: string[];
  body: string[];
}

const MAX_TERMS = 8;

function toWesternDigits(value: string): string {
  return value.replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

/** Lower-cases and folds accents, Arabic diacritics and letter variants. */
export function normalizeText(value: string): string {
  return toWesternDigits(value)
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Removes the Arabic definite article from longer words. */
function stripArticle(token: string): string {
  return token.startsWith('ال') && token.length > 3 ? token.slice(2) : token;
}

export function tokenize(value: string): string[] {
  const normalized = normalizeText(value);
  return normalized ? normalized.split(' ') : [];
}

// Document tokens keep both forms ("الخدمات" and "خدمات").
function documentTokens(value: string): string[] {
  const tokens = tokenize(value);
  return [...new Set([...tokens, ...tokens.map(stripArticle)])];
}

export function prepareDocument(doc: SearchDocument): PreparedDocument {
  return {
    doc,
    title: documentTokens(doc.title),
    summary: documentTokens(doc.summary),
    body: documentTokens(doc.body),
  };
}

function fieldScore(
  tokens: readonly string[],
  term: string,
  exact: number,
  prefix: number,
): number {
  let best = 0;
  for (const token of tokens) {
    if (token === term) return exact;
    if (term.length >= 2 && token.startsWith(term)) best = prefix;
  }
  return best;
}

/**
 * Every query term must match the title, summary or body (exact or prefix).
 * Title matches rank highest, then summary, then body.
 */
export function searchDocuments(
  index: readonly PreparedDocument[],
  query: string,
  limit = 50,
): SearchDocument[] {
  const terms = [...new Set(tokenize(query).map(stripArticle))].slice(0, MAX_TERMS);
  if (terms.length === 0) return [];

  const scored: { doc: SearchDocument; score: number }[] = [];
  for (const entry of index) {
    let total = 0;
    let matchesAll = true;
    for (const term of terms) {
      const score = Math.max(
        fieldScore(entry.title, term, 10, 6),
        fieldScore(entry.summary, term, 4, 3),
        fieldScore(entry.body, term, 2, 1),
      );
      if (score === 0) {
        matchesAll = false;
        break;
      }
      total += score;
    }
    if (matchesAll) scored.push({ doc: entry.doc, score: total });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
    .slice(0, limit)
    .map((entry) => entry.doc);
}
