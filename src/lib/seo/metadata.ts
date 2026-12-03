import type { Metadata } from 'next';
import { shareImages } from '@/config/shareImages';
import { siteConfig } from '@/config/site';
import { routing, type Locale } from '@/i18n/routing';
import type { SeoView } from '@/lib/content/seo';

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
  /** SEO settings of a content item; omit for fixed pages. */
  seo?: SeoView;
}

/**
 * Standard page metadata (Sprints 20, 38): title, description, canonical,
 * hreflang alternates (en, ar, x-default → English), Open Graph and Twitter
 * with a share image. URLs are relative and resolved against metadataBase in
 * the locale layout, which also controls indexing (noindex until launch).
 *
 * While an item has no approved Arabic, its /ar page shows English text, so
 * the canonical points to the English page and no Arabic version is announced.
 */
export function buildPageMetadata({
  locale,
  path,
  title: defaultTitle,
  description: defaultDescription,
  seo,
}: PageMetadataInput): Metadata {
  const title = seo?.title ?? defaultTitle;
  const description = seo?.description ?? defaultDescription;
  const available = routing.locales.filter((item) => item !== 'ar' || (seo?.hasArabic ?? true));
  const contentLocale = available.includes(locale) ? locale : routing.defaultLocale;
  const canonical = localizedPath(contentLocale, path);
  const images = [seo?.image ?? shareImages[contentLocale]];

  const languages: Record<string, string> = {};
  for (const item of available) {
    languages[item] = localizedPath(item, path);
  }
  languages['x-default'] = localizedPath(routing.defaultLocale, path);

  return {
    title,
    description,
    alternates: { canonical, languages },
    ...(seo?.noIndex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: 'website',
      siteName: siteConfig.name,
      title,
      description,
      url: canonical,
      locale: OPEN_GRAPH_LOCALE[contentLocale],
      alternateLocale: available
        .filter((item) => item !== contentLocale)
        .map((item) => OPEN_GRAPH_LOCALE[item]),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
  };
}
