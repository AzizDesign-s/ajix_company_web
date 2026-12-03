import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { PageHeader } from '@/components/shared/pageHeader';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { ErrorTrigger } from '../../_preview/errorTrigger';

type ErrorPreviewPageProps = {
  params: LocaleParams;
  searchParams: Promise<{ server?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: Pick<ErrorPreviewPageProps, 'params'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'ErrorPage' });
  return { title: t('previewTitle'), robots: { index: false, follow: false } };
}

// Hidden preview of the error page (Sprint 43), also used by the automated
// tests. ?server=1 fails on the server, which also sends an alert. Not linked
// anywhere and hidden on the live site.
export default async function ErrorPreviewPage({ params, searchParams }: ErrorPreviewPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  if ((await searchParams).server === '1') {
    // The address is invented: the tests check that alerts never contain it.
    throw new Error('Error page preview for person@example.com');
  }
  const t = await getTranslations('ErrorPage');

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: t('previewTitle') }]}
        title={t('previewTitle')}
        description={t('previewText')}
      />
      <Section labelledBy="page-title" className="items-start pt-0">
        <ErrorTrigger label={t('previewButton')} />
      </Section>
    </main>
  );
}
