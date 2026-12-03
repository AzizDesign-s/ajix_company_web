import { sampleInsights } from '@/content/insightsPlaceholders';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import { getContent, type ContentSnapshot } from '@/lib/content/source';
import type { Insight, InsightCategory, Localized, RichTextBlock } from '@/types/content';
import { seoView, type SeoView } from '@/lib/content/seo';

export interface InsightTeaser {
  slug: string;
  href: string;
  title: string;
  excerpt: string;
}

export interface InsightView extends InsightTeaser {
  id: string;
  body: RichTextBlock[];
  category: InsightCategory;
  cover?: { src: string; alt: string; width: number; height: number };
  /** Individual byline when set; otherwise the company team is shown. */
  authorName?: string;
  publishedAt: string;
  readingMinutes: number;
  /** Labelled sample post (never indexed, never on the homepage). */
  isSample: boolean;
  seo: SeoView;
  lang?: 'en';
}

const WORDS_PER_MINUTE = 200;

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

function readingMinutes(blocks: readonly RichTextBlock[]): number {
  const words = blocks
    .flatMap((block) => (block.children as { text?: string }[] | undefined) ?? [])
    .map((child) => child.text ?? '')
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

function toView(item: Insight, locale: Locale): InsightView {
  const body = text(item.body, locale);
  return {
    id: item._id,
    slug: item.slug.current,
    href: dynamicRoutes.insight(item.slug.current),
    title: text(item.title, locale),
    excerpt: text(item.excerpt, locale),
    body,
    category: item.category,
    cover: item.coverImage
      ? {
          src: item.coverImage.assetRef,
          alt: text(item.coverImage.alt, locale),
          width: item.coverImage.width,
          height: item.coverImage.height,
        }
      : undefined,
    authorName: item.authorName ?? undefined,
    publishedAt: item.publishedAt,
    readingMinutes: readingMinutes(body),
    isSample: sampleInsights.includes(item._id),
    seo: seoView(item, locale),
    lang: locale === 'ar' && item.translation.ar === 'missing' ? 'en' : undefined,
  };
}

// Approved posts, newest first.
function published(content: ContentSnapshot): Insight[] {
  return content.insights
    .filter((item) => item.publicationApproved)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getAllInsights(locale: Locale): Promise<InsightView[]> {
  return published(await getContent()).map((item) => toView(item, locale));
}

export async function getInsightBySlug(
  slug: string,
  locale: Locale,
): Promise<InsightView | undefined> {
  const item = published(await getContent()).find((entry) => entry.slug.current === slug);
  return item ? toView(item, locale) : undefined;
}

export async function getInsightSlugs(): Promise<string[]> {
  return published(await getContent()).map((item) => item.slug.current);
}

/** Newest approved, non-sample posts for the homepage teaser. */
export async function getFeaturedInsights(locale: Locale, limit = 3): Promise<InsightTeaser[]> {
  return (await getAllInsights(locale))
    .filter((item) => !item.isSample)
    .slice(0, limit)
    .map(({ slug, href, title, excerpt }) => ({ slug, href, title, excerpt }));
}
