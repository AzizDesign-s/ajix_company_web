import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormatter, getTranslations } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { PageHeader } from '@/components/shared/pageHeader';
import { RichText } from '@/components/shared/richText';
import { Alert } from '@/components/ui/alert';
import type { Locale } from '@/i18n/routing';
import { getLegalPage, legalPaths, type LegalKind } from '@/lib/content/legalPages';
import { buildPageMetadata } from '@/lib/seo/metadata';

interface LegalDocumentProps {
  kind: LegalKind;
  locale: Locale;
}

/** Page metadata; unreviewed legal pages are never indexed. */
export async function legalMetadata({ kind, locale }: LegalDocumentProps): Promise<Metadata> {
  const page = await getLegalPage(kind, locale);
  if (!page) return {};
  const t = await getTranslations({ locale, namespace: 'Legal' });
  const metadata = buildPageMetadata({
    locale,
    path: legalPaths[kind],
    title: page.title,
    description: t(`descriptions.${kind}`),
    seo: page.seo,
  });
  return page.isReviewed ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

// Shared body of the privacy policy and the terms (Sprint 40). A draft notice
// is shown until a legal review date is recorded in Sanity.
export async function LegalDocument({ kind, locale }: LegalDocumentProps) {
  const page = await getLegalPage(kind, locale);
  if (!page) notFound();

  const t = await getTranslations({ locale, namespace: 'Legal' });
  const format = await getFormatter({ locale });

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: page.title }]}
        title={page.title}
        description={t(`descriptions.${kind}`)}
        englishOnly={Boolean(page.lang)}
        note={
          page.isReviewed && page.effectiveFrom
            ? t('effectiveFrom', { date: format.dateTime(new Date(page.effectiveFrom), 'long') })
            : undefined
        }
      />
      <Section labelledBy="page-title" className="items-stretch pt-0">
        <div className="flex max-w-3xl flex-col gap-10">
          {!page.isReviewed && (
            <Alert>
              <p className="font-semibold">{t('draftTitle')}</p>
              <p className="text-muted mt-1">{t('draftText')}</p>
            </Alert>
          )}
          <RichText blocks={page.body} headingAs="h2" />
        </div>
      </Section>
    </main>
  );
}
