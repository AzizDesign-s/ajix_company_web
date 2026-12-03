import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { LegalDocument, legalMetadata } from '@/components/sections/legal/legalDocument';
import { resolveLocale, type LocaleParams } from '@/i18n/params';

type TermsPageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: TermsPageProps): Promise<Metadata> {
  return legalMetadata({ kind: 'termsAndConditions', locale: await resolveLocale(params) });
}

export default async function TermsPage({ params }: TermsPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  return <LegalDocument kind="termsAndConditions" locale={locale} />;
}
