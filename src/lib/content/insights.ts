import { insights } from '@/content/insights';
import { sampleInsights } from '@/content/insightsPlaceholders';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import type { Insight, InsightCategory, Localized, RichTextBlock } from '@/types/content';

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
    authorName: item.authorName,
    publishedAt: item.publishedAt,
    readingMinutes: readingMinutes(body),
    isSample: sampleInsights.includes(item._id),
  };
}

// Approved posts, newest first.
function published(): Insight[] {
  return insights
    .filter((item) => item.publicationApproved)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getAllInsights(locale: Locale): InsightView[] {
  return published().map((item) => toView(item, locale));
}

export function getInsightBySlug(slug: string, locale: Locale): InsightView | undefined {
  const item = published().find((entry) => entry.slug.current === slug);
  return item ? toView(item, locale) : undefined;
}

export function getInsightSlugs(): string[] {
  return published().map((item) => item.slug.current);
}

/** Newest approved, non-sample posts for the homepage teaser. */
export function getFeaturedInsights(locale: Locale, limit = 3): InsightTeaser[] {
  return getAllInsights(locale)
    .filter((item) => !item.isSample)
    .slice(0, limit)
    .map(({ slug, href, title, excerpt }) => ({ slug, href, title, excerpt }));
}
