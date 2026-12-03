import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { JobSampleBadge } from '@/components/sections/careers/jobBadges';
import { InsightList } from '@/components/sections/insights/insightCard';
import { ContactCta } from '@/components/shared/contactCta';
import { JsonLd } from '@/components/shared/jsonLd';
import { PageHeader } from '@/components/shared/pageHeader';
import { RichText } from '@/components/shared/richText';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { dynamicRoutes, staticRoutes } from '@/config/routes';
import { resolveLocale } from '@/i18n/params';
import { getAllInsights, getInsightBySlug, getInsightSlugs } from '@/lib/content/insights';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { articleData } from '@/lib/seo/structuredData';

type InsightPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

// Only approved posts exist; any other slug is a 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getInsightSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: InsightPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const post = await getInsightBySlug(slug, locale);
  if (!post) return {};
  const metadata = buildPageMetadata({
    locale,
    path: dynamicRoutes.insight(post.slug),
    title: post.title,
    description: post.excerpt,
    seo: post.seo,
  });
  // Sample posts are never indexed.
  return post.isSample ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

// Article template (Sprint 31) for articles, news and product updates.
export default async function InsightPage({ params }: InsightPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const { slug } = await params;
  const post = await getInsightBySlug(slug, locale);
  if (!post) notFound();

  const t = await getTranslations('InsightsPage');
  const d = await getTranslations('InsightDetail');
  const n = await getTranslations('Navigation');
  const format = await getFormatter();

  const readingLabel = (minutes: number) =>
    t('readingTime', { count: minutes, shown: format.number(minutes, 'integer') });

  const others = (await getAllInsights(locale))
    .filter((entry) => entry.slug !== post.slug)
    .slice(0, 3)
    .map((entry) => ({
      slug: entry.slug,
      href: entry.href,
      title: entry.title,
      excerpt: entry.excerpt,
      categoryLabel: t(`categories.${entry.category}`),
      dateTime: entry.publishedAt,
      dateLabel: format.dateTime(new Date(entry.publishedAt), 'long'),
      readingLabel: readingLabel(entry.readingMinutes),
      sampleLabel: entry.isSample ? t('sampleBadge') : undefined,
      cover: entry.cover,
    }));

  return (
    <main id="main-content">
      {!post.isSample && <JsonLd data={articleData(post, locale)} />}
      <PageHeader
        breadcrumbs={[{ label: n('insights'), href: staticRoutes.insights }, { label: post.title }]}
        eyebrow={t(`categories.${post.category}`)}
        title={post.title}
        englishOnly={Boolean(post.lang)}
        description={post.excerpt}
        meta={post.isSample ? <JobSampleBadge label={t('sampleBadge')} /> : undefined}
        note={
          <>
            <p>
              {t('byline', { author: post.authorName ?? t('author') })}
              <span aria-hidden="true"> · </span>
              <time dateTime={post.publishedAt}>
                {format.dateTime(new Date(post.publishedAt), 'long')}
              </time>
              <span aria-hidden="true"> · </span>
              {readingLabel(post.readingMinutes)}
            </p>
            {post.isSample && <p className="mt-2">{t('sampleNote')}</p>}
          </>
        }
      />

      <Section labelledBy="page-title" className="items-stretch pt-0">
        <article aria-labelledby="page-title" className="w-full max-w-3xl">
          <RichText blocks={post.body} />
        </article>
      </Section>

      {others.length > 0 && (
        <Section labelledBy="insight-more-title" className="items-stretch">
          <SectionHeader
            titleId="insight-more-title"
            title={d('more')}
            action={
              <Button variant="surface" size="md" href={staticRoutes.insights}>
                {d('moreAll')}
              </Button>
            }
          />
          <div className="mt-10 w-full">
            <InsightList items={others} />
          </div>
        </Section>
      )}

      <ContactCta />
    </main>
  );
}
