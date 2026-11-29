import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { formats, TIME_ZONE } from '@/i18n/formats';
import { routing } from '@/i18n/routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    timeZone: TIME_ZONE,
    formats,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
