import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { PageHeader } from '@/components/shared/pageHeader';
import { cookieConsentEnabled } from '@/config/consent';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { ConsentPreview } from '../../_preview/consentPreview';

type ConsentPreviewPageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: ConsentPreviewPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'Consent' });
  return { title: t('previewTitle'), robots: { index: false, follow: false } };
}

// Hidden preview of the cookie banner (Sprint 40), also used by the automated
// tests. Not linked anywhere and hidden on the live site.
export default async function ConsentPreviewPage({ params }: ConsentPreviewPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('Consent');

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: t('previewTitle') }]}
        title={t('previewTitle')}
        description={t('previewText')}
      />
      <Section labelledBy="page-title" className="items-start pt-0">
        <ConsentPreview showBanner={!cookieConsentEnabled} />
      </Section>
    </main>
  );
}
