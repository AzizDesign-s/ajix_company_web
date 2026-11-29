import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { SearchForm } from '@/components/search/searchForm';
import { Breadcrumbs } from '@/components/shared/breadcrumbs';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Alert } from '@/components/ui/alert';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { normalizeSearchQuery } from '@/lib/search/query';

type SearchPageProps = {
  params: LocaleParams;
  searchParams: Promise<{ q?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: Pick<SearchPageProps, 'params'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'Search' });
  return {
    title: t('pageTitle'),
    // Search results pages are never indexed, even after launch.
    robots: { index: false, follow: true },
  };
}

// Search shell (Sprint 12). Published-content results arrive in Sprint 32.
export default async function SearchPage({ params, searchParams }: SearchPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('Search');
  const query = normalizeSearchQuery((await searchParams).q);

  return (
    <main id="main-content" className="pt-32">
      <Section className="items-stretch gap-8 pt-0">
        <Breadcrumbs items={[{ label: t('pageTitle') }]} />
        <SectionHeader
          as="h1"
          title={t('pageTitle')}
          description={query ? t('resultsFor', { query }) : t('empty')}
        />
        <SearchForm id="search-page-input" defaultValue={query} className="max-w-2xl" />
        <Alert tone="info">{t('comingSoon')}</Alert>
      </Section>
    </main>
  );
}
