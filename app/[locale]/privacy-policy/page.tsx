import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { LegalDocument, legalMetadata } from '@/components/sections/legal/legalDocument';
import { resolveLocale, type LocaleParams } from '@/i18n/params';

type PrivacyPolicyPageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: PrivacyPolicyPageProps): Promise<Metadata> {
  return legalMetadata({ kind: 'privacyPolicy', locale: await resolveLocale(params) });
}

export default async function PrivacyPolicyPage({ params }: PrivacyPolicyPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  return <LegalDocument kind="privacyPolicy" locale={locale} />;
}
