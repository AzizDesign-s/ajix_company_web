import type { Locale } from '@/i18n/routing';
import type { Localized } from '@/types/content';

/**
 * Returns the value for the requested locale, or undefined when it is missing.
 * Unapproved Arabic is already removed by the content source (Sprint 38), so
 * callers fall back to English with `localize(field, locale) ?? field.en`.
 */
export function localize<T>(field: Localized<T> | undefined, locale: Locale): T | undefined {
  if (!field) return undefined;
  const value = locale === 'en' ? field.en : field.ar;
  if (typeof value === 'string' && value.trim() === '') return undefined;
  return value;
}
