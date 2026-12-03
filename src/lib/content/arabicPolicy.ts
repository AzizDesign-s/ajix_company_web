import type { BaseDocument } from '@/types/content';

// Owner decision (Sprint 38): Arabic is published only when it is approved.
// Everything else falls back to the English text on /ar.

/** Removes the Arabic side of every { en, ar } pair inside a document. */
function withoutArabic(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutArabic);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !(key === 'ar' && 'en' in value))
      .map(([key, child]) => [key, withoutArabic(child)]),
  );
}

/**
 * Returns the document as the site may show it: Arabic kept and marked
 * 'approved', or Arabic removed and marked 'missing'. showDrafts is for local
 * previews and the automated tests only.
 */
export function applyArabicPolicy<T extends Pick<BaseDocument, 'translation'>>(
  document: T,
  showDrafts: boolean,
): T {
  const status = document.translation.ar;
  const usable = status === 'approved' || (showDrafts && status === 'draft');
  const content = usable ? document : (withoutArabic(document) as T);
  return { ...content, translation: { ar: usable ? 'approved' : 'missing' } };
}
