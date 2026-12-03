import { staticRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import { seoView, type SeoView } from '@/lib/content/seo';
import { getContent } from '@/lib/content/source';
import type { LegalPage, RichTextBlock } from '@/types/content';

export type LegalKind = LegalPage['kind'];

export const legalPaths: Readonly<Record<LegalKind, string>> = {
  privacyPolicy: staticRoutes.privacyPolicy,
  termsAndConditions: staticRoutes.termsAndConditions,
};

export interface LegalPageView {
  title: string;
  body: RichTextBlock[];
  /** False shows the draft notice and keeps the page out of search engines. */
  isReviewed: boolean;
  effectiveFrom?: string;
  seo: SeoView;
  lang?: 'en';
}

/** Reviewed = a legal review date is recorded in Sanity. */
export function isLegalPageReviewed(page: Pick<LegalPage, 'reviewedAt'>): boolean {
  return Boolean(page.reviewedAt);
}

export async function getLegalPage(
  kind: LegalKind,
  locale: Locale,
): Promise<LegalPageView | undefined> {
  const page = (await getContent()).legalPages.find((item) => item.kind === kind);
  if (!page) return undefined;

  return {
    title: localize(page.title, locale) ?? page.title.en,
    body: localize(page.body, locale) ?? page.body.en,
    isReviewed: isLegalPageReviewed(page),
    effectiveFrom: page.effectiveFrom ?? undefined,
    seo: seoView(page, locale),
    lang: locale === 'ar' && page.translation.ar === 'missing' ? 'en' : undefined,
  };
}
