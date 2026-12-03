import type { Metadata } from 'next';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { QuickLinks } from '@/components/search/quickLinks';
import { SearchForm } from '@/components/search/searchForm';
import { Breadcrumbs } from '@/components/shared/breadcrumbs';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Link } from '@/i18n/navigation';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getSearchIndex } from '@/lib/search/documents';
import { searchDocuments } from '@/lib/search/engine';
import { normalizeSearchQuery } from '@/lib/search/query';
import { ContentText } from '@/components/shared/contentText';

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

// Site search (Sprints 12, 32): published content only, matched in the
// current locale. Rendered on the server; works without JavaScript.
export default async function SearchPage({ params, searchParams }: SearchPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('Search');
  const format = await getFormatter();
  const query = normalizeSearchQuery((await searchParams).q);
  const results = query ? searchDocuments(await getSearchIndex(locale), query) : [];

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

        {query === '' && <QuickLinks />}

        {query !== '' && results.length === 0 && (
          <div className="border-border flex flex-col gap-4 rounded-2xl border border-dashed p-8">
            <p role="status" className="font-heading text-foreground text-xl font-semibold">
              {t('noResults', { query })}
            </p>
            <p className="text-muted text-sm">{t('noResultsHint')}</p>
            <QuickLinks />
          </div>
        )}

        {results.length > 0 && (
          <section aria-labelledby="search-results-title" className="flex flex-col gap-4">
            <h2 id="search-results-title" className="sr-only">
              {t('resultsTitle')}
            </h2>
            <p role="status" className="text-muted text-sm">
              {t('results', {
                count: results.length,
                shown: format.number(results.length, 'integer'),
              })}
            </p>
            <ol className="flex flex-col gap-4">
              {results.map((result) => (
                <li key={result.id}>
                  <article className="border-border bg-card hover:border-primary/60 relative rounded-2xl border p-6 transition-colors">
                    <p className="text-eyebrow text-xs font-semibold tracking-widest uppercase">
                      {t(`types.${result.type}`)}
                    </p>
                    <h3 className="font-heading text-foreground mt-2 text-xl font-semibold">
                      <Link
                        href={result.href}
                        lang={result.titleLang}
                        className="focus-visible:ring-ring rounded-sm after:absolute after:inset-0 after:rounded-2xl focus-visible:ring-2 focus-visible:outline-none"
                      >
                        <ContentText>{result.title}</ContentText>
                      </Link>
                    </h3>
                    {result.summary && (
                      <p
                        lang={result.summaryLang}
                        className="text-foreground/80 mt-2 text-sm leading-relaxed"
                      >
                        <ContentText>{result.summary}</ContentText>
                      </p>
                    )}
                  </article>
                </li>
              ))}
            </ol>
          </section>
        )}
      </Section>
    </main>
  );
}
