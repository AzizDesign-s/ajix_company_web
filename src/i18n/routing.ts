import { defineRouting } from 'next-intl/routing';

export const locales = ['en', 'ar'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

// Every page is prefixed (/en, /ar). The root URL is negotiated from the
// visitor's Accept-Language header and falls back to English.
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always',
  localeDetection: true,
});
