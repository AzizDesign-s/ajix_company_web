import type { Locale } from '@/i18n/routing';
import type { BaseDocument, Localized } from '@/types/content';

/**
 * Returns the value for the requested locale, or undefined when it is missing.
 * There is deliberately no silent English fallback: whether an untranslated
 * Arabic page is hidden or shown in English is decided in Sprint 38.
 */
export function localize<T>(field: Localized<T> | undefined, locale: Locale): T | undefined {
  if (!field) return undefined;
  const value = locale === 'en' ? field.en : field.ar;
  if (typeof value === 'string' && value.trim() === '') return undefined;
  return value;
}

/** English is always publishable; Arabic only once its translation is approved. */
export function isPublishedFor(doc: Pick<BaseDocument, 'translation'>, locale: Locale): boolean {
  return locale === 'en' || doc.translation.ar === 'approved';
}
