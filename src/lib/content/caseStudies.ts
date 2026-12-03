import { industrySlugs } from '@/config/catalog';
import { industries, type IndustryKey } from '@/config/industries';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import { getContent, type ContentSnapshot } from '@/lib/content/source';
import type { CaseStudy, Localized, RichTextBlock } from '@/types/content';
import { seoView, type SeoView } from '@/lib/content/seo';

export interface CaseStudyTeaserView {
  slug: string;
  href: string;
  title: string;
  summary: string;
}

export interface CaseStudyView extends CaseStudyTeaserView {
  /** 'en' when the title has no Arabic version (project names stay Latin). */
  titleLang?: 'en';
  body: RichTextBlock[];
  cover: { src: string; alt: string; width: number; height: number };
  services: { id: string; slug: string; title: string; href: string }[];
  industries: { key: IndustryKey; href: string }[];
  /** Verified outcomes only. */
  outcomes: { key: string; label: string; value: string }[];
  publishedAt: string;
  seo: SeoView;
  lang?: 'en';
}

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

// Industry references use the id pattern "industry-<slug>".
const INDUSTRY_BY_REF = new Map(
  industries.map((item) => [`industry-${industrySlugs[item.key]}`, item]),
);

function toView(content: ContentSnapshot, item: CaseStudy, locale: Locale): CaseStudyView {
  const localizedTitle = localize(item.title, locale);

  return {
    slug: item.slug.current,
    href: dynamicRoutes.caseStudy(item.slug.current),
    title: localizedTitle ?? item.title.en,
    titleLang: localizedTitle ? undefined : 'en',
    summary: text(item.summary, locale),
    body: text(item.body, locale),
    cover: {
      src: item.coverImage.assetRef,
      alt: text(item.coverImage.alt, locale),
      width: item.coverImage.width,
      height: item.coverImage.height,
    },
    services: item.services
      .map((reference) => content.services.find((service) => service._id === reference._ref))
      .filter((service) => service !== undefined)
      .map((service) => ({
        id: service._id,
        slug: service.slug.current,
        title: text(service.title, locale),
        href: dynamicRoutes.service(service.slug.current),
      })),
    industries: item.industries
      .map((reference) => INDUSTRY_BY_REF.get(reference._ref))
      .filter((industry) => industry !== undefined)
      .map((industry) => ({ key: industry.key, href: industry.href })),
    outcomes: item.outcomes
      .filter((outcome) => outcome.verified)
      .map((outcome) => ({
        key: outcome._key,
        label: text(outcome.label, locale),
        value: outcome.value,
      })),
    publishedAt: item.publishedAt,
    seo: seoView(item, locale),
    lang: locale === 'ar' && item.translation.ar === 'missing' ? 'en' : undefined,
  };
}

function published(content: ContentSnapshot): CaseStudy[] {
  return content.caseStudies.filter((item) => item.publicationApproved && Boolean(item.coverImage));
}

/** Approved case studies that used a given service (snapshot helper). */
export function caseStudyTeasersForService(
  content: ContentSnapshot,
  serviceId: string,
  locale: Locale,
): CaseStudyTeaserView[] {
  return published(content)
    .filter((item) => item.services.some((reference) => reference._ref === serviceId))
    .map((item) => {
      const view = toView(content, item, locale);
      return { slug: view.slug, href: view.href, title: view.title, summary: view.summary };
    });
}

/** Approved case studies tagged with a given industry (snapshot helper). */
export function caseStudiesForIndustry(
  content: ContentSnapshot,
  industryId: string,
  locale: Locale,
): CaseStudyView[] {
  return published(content)
    .filter((item) => item.industries.some((reference) => reference._ref === industryId))
    .map((item) => toView(content, item, locale));
}

/** All approved case studies in display order. */
export async function getAllCaseStudies(locale: Locale): Promise<CaseStudyView[]> {
  const content = await getContent();
  return published(content).map((item) => toView(content, item, locale));
}

/** One approved case study by slug, or undefined. */
export async function getCaseStudyBySlug(
  slug: string,
  locale: Locale,
): Promise<CaseStudyView | undefined> {
  const content = await getContent();
  const item = published(content).find((entry) => entry.slug.current === slug);
  return item ? toView(content, item, locale) : undefined;
}

/** Slugs of approved case studies, for static generation. */
export async function getCaseStudySlugs(): Promise<string[]> {
  return published(await getContent()).map((item) => item.slug.current);
}
