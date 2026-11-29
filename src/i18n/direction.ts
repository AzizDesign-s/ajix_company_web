import type { Locale } from '@/i18n/routing';

const RTL_LOCALES: readonly Locale[] = ['ar'];

export function getDirection(locale: Locale): 'ltr' | 'rtl' {
  return RTL_LOCALES.includes(locale) ? 'rtl' : 'ltr';
}
