import { caseStudies } from '@/content/caseStudies';
import { services } from '@/content/services';
import { industrySlugs } from '@/config/catalog';
import { industries, type IndustryKey } from '@/config/industries';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import type { CaseStudy, Localized, RichTextBlock } from '@/types/content';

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
}

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

// Industry references use the id pattern "industry-<slug>".
const INDUSTRY_BY_REF = new Map(
  industries.map((item) => [`industry-${industrySlugs[item.key]}`, item]),
);

function isPublishable(item: CaseStudy | undefined): item is CaseStudy {
  return item !== undefined && item.publicationApproved;
}

function toView(item: CaseStudy, locale: Locale): CaseStudyView {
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
      .map((reference) => services.find((service) => service._id === reference._ref))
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
  };
}

function published(): CaseStudy[] {
  return caseStudies.filter(isPublishable);
}

/** All approved case studies in display order. */
export function getAllCaseStudies(locale: Locale): CaseStudyView[] {
  return published().map((item) => toView(item, locale));
}

/** One approved case study by slug, or undefined. */
export function getCaseStudyBySlug(slug: string, locale: Locale): CaseStudyView | undefined {
  const item = published().find((entry) => entry.slug.current === slug);
  return item ? toView(item, locale) : undefined;
}

/** Slugs of approved case studies, for static generation. */
export function getCaseStudySlugs(): string[] {
  return published().map((item) => item.slug.current);
}

/** Approved case studies that used a given service (by service _id). */
export function getCaseStudyTeasersForService(
  serviceId: string,
  locale: Locale,
): CaseStudyTeaserView[] {
  return published()
    .filter((item) => item.services.some((reference) => reference._ref === serviceId))
    .map((item) => {
      const view = toView(item, locale);
      return { slug: view.slug, href: view.href, title: view.title, summary: view.summary };
    });
}

/** Approved case studies tagged with a given industry (by industry _id). */
export function getCaseStudiesForIndustry(industryId: string, locale: Locale): CaseStudyView[] {
  return published()
    .filter((item) => item.industries.some((reference) => reference._ref === industryId))
    .map((item) => toView(item, locale));
}
