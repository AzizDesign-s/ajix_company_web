import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import { seoView, type SeoView } from '@/lib/content/seo';
import { getContent, type ContentSnapshot } from '@/lib/content/source';
import type { Campaign, Localized, RichTextBlock } from '@/types/content';

export interface CampaignView {
  slug: string;
  title: string;
  summary: string;
  body: RichTextBlock[];
  /** Slugs preselected in the enquiry form. */
  serviceSlug?: string;
  productSlug?: string;
  seo: SeoView;
  lang?: 'en';
}

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

/** True between the optional start and end of a campaign. */
export function isCampaignActive(
  campaign: Pick<Campaign, 'startsAt' | 'endsAt'>,
  now: Date = new Date(),
): boolean {
  const time = now.getTime();
  if (campaign.startsAt && new Date(campaign.startsAt).getTime() > time) return false;
  return !campaign.endsAt || new Date(campaign.endsAt).getTime() > time;
}

function toView(content: ContentSnapshot, campaign: Campaign, locale: Locale): CampaignView {
  return {
    slug: campaign.slug.current,
    title: text(campaign.title, locale),
    summary: text(campaign.summary, locale),
    body: text(campaign.body, locale),
    serviceSlug: content.services.find((item) => item._id === campaign.service?._ref)?.slug.current,
    productSlug: content.products.find((item) => item._id === campaign.product?._ref)?.slug.current,
    seo: seoView(campaign, locale),
    lang: locale === 'ar' && campaign.translation.ar === 'missing' ? 'en' : undefined,
  };
}

/** One running campaign by slug; undefined before its start or after its end. */
export async function getCampaignBySlug(
  slug: string,
  locale: Locale,
): Promise<CampaignView | undefined> {
  const content = await getContent();
  const campaign = content.campaigns.find((item) => item.slug.current === slug);
  return campaign && isCampaignActive(campaign) ? toView(content, campaign, locale) : undefined;
}

/** Slugs of running campaigns, for static generation. */
export async function getCampaignSlugs(): Promise<string[]> {
  return (await getContent()).campaigns
    .filter((campaign) => isCampaignActive(campaign))
    .map((campaign) => campaign.slug.current);
}
