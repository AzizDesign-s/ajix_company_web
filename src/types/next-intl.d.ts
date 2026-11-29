import type { formats } from '@/i18n/formats';
import type { routing } from '@/i18n/routing';
import type messages from '../../messages/en.json';

// English is the source catalogue: every useTranslations/getTranslations key
// is type-checked against it. tests/e2e/messages.spec.ts keeps ar.json in
// sync.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
    Formats: typeof formats;
  }
}
