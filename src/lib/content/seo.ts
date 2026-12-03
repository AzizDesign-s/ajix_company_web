import type { ShareImage } from '@/config/shareImages';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import type { BaseDocument } from '@/types/content';

export interface SeoView {
  title?: string;
  description?: string;
  image?: ShareImage;
  noIndex: boolean;
  /** False while the Arabic page shows the English text. */
  hasArabic: boolean;
}

/** SEO settings of one document, as edited in Sanity. */
export function seoView(
  document: Pick<BaseDocument, 'seo' | 'translation'>,
  locale: Locale,
): SeoView {
  const { seo } = document;
  const image = seo?.ogImage;

  return {
    title: seo?.title ? (localize(seo.title, locale) ?? seo.title.en) : undefined,
    description: seo?.description
      ? (localize(seo.description, locale) ?? seo.description.en)
      : undefined,
    // Sanity crops the uploaded image to the size social networks expect.
    image: image?.assetRef
      ? {
          url: `${image.assetRef}?w=1200&h=630&fit=crop&fm=jpg`,
          alt: localize(image.alt, locale) ?? image.alt.en,
          width: 1200,
          height: 630,
        }
      : undefined,
    noIndex: seo?.noIndex === true,
    hasArabic: document.translation.ar === 'approved',
  };
}
