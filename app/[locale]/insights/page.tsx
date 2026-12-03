import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { InsightList } from '@/components/sections/insights/insightCard';
import { InsightExplorer, type InsightItem } from '@/components/sections/insights/insightExplorer';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { staticRoutes } from '@/config/routes';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getAllInsights } from '@/lib/content/insights';
import { buildPageMetadata } from '@/lib/seo/metadata';
import type { InsightCategory } from '@/types/content';

type InsightsPageProps = {
  params: LocaleParams;
};

const CATEGORY_ORDER: readonly InsightCategory[] = ['article', 'news', 'productUpdate'];

export async function generateMetadata({ params }: InsightsPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'InsightsPage' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.insights,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

// Insights listing (Sprint 31): approved posts, newest first, with a
// URL-based category filter.
export default async function InsightsPage({ params }: InsightsPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('InsightsPage');
  const n = await getTranslations('Navigation');
  const format = await getFormatter();
  const posts = await getAllInsights(locale);

  const items: InsightItem[] = posts.map((post) => ({
    slug: post.slug,
    href: post.href,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    categoryLabel: t(`categories.${post.category}`),
    dateTime: post.publishedAt,
    dateLabel: format.dateTime(new Date(post.publishedAt), 'long'),
    readingLabel: t('readingTime', {
      count: post.readingMinutes,
      shown: format.number(post.readingMinutes, 'integer'),
    }),
    sampleLabel: post.isSample ? t('sampleBadge') : undefined,
    cover: post.cover,
  }));

  const present = new Set(posts.map((post) => post.category));
  const categories = CATEGORY_ORDER.filter((category) => present.has(category)).map((category) => ({
    value: category,
    label: t(`categories.${category}`),
  }));
  const hasSample = posts.some((post) => post.isSample);

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('insights') }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        englishOnly={posts.some((item) => Boolean(item.lang))}
        description={t('description')}
        note={hasSample ? t('sampleNote') : undefined}
      />

      <Section labelledBy="insights-list-title" className="items-stretch pt-0">
        <h2 id="insights-list-title" className="sr-only">
          {t('listTitle')}
        </h2>
        {items.length === 0 ? (
          <div className="border-border flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center">
            <p className="font-heading text-foreground text-xl font-semibold">{t('emptyAll')}</p>
            <p className="text-muted text-sm">{t('emptyAllText')}</p>
          </div>
        ) : (
          <Suspense fallback={<InsightList items={items} />}>
            <InsightExplorer items={items} categories={categories} />
          </Suspense>
        )}
      </Section>

      <ContactCta />
    </main>
  );
}
