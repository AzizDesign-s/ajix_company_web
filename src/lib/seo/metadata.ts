import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { routing, type Locale } from '@/i18n/routing';

const OPEN_GRAPH_LOCALE: Record<Locale, string> = {
  en: 'en_AE',
  ar: 'ar_AE',
};

/** Locale-prefixed path for a locale-agnostic route ('/' → '/en'). */
export function localizedPath(locale: Locale, path: string): string {
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

interface PageMetadataInput {
  locale: Locale;
  /** Locale-agnostic path, e.g. '/services/digital-marketing'. */
  path: string;
  title: string;
  description: string;
}

/**
 * Standard page metadata (Sprint 20): title, description, canonical,
 * hreflang alternates (en, ar, x-default → English), Open Graph and Twitter.
 * URLs are relative and resolved against metadataBase (site URL) in the
 * locale layout. Indexing stays controlled by the layout (noindex until
 * launch). Social images are added in Sprint 38.
 */
export function buildPageMetadata({
  locale,
  path,
  title,
  description,
}: PageMetadataInput): Metadata {
  const languages: Record<string, string> = {};
  for (const item of routing.locales) {
    languages[item] = localizedPath(item, path);
  }
  languages['x-default'] = localizedPath(routing.defaultLocale, path);

  return {
    title,
    description,
    alternates: {
      canonical: localizedPath(locale, path),
      languages,
    },
    openGraph: {
      type: 'website',
      siteName: siteConfig.name,
      title,
      description,
      url: localizedPath(locale, path),
      locale: OPEN_GRAPH_LOCALE[locale],
      alternateLocale: routing.locales
        .filter((item) => item !== locale)
        .map((item) => OPEN_GRAPH_LOCALE[item]),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}
