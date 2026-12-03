import { Building2, type LucideIcon } from 'lucide-react';
import { industries as industryConfig } from '@/config/industries';
import { megaMenus } from '@/config/navigation';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { caseStudiesForIndustry, type CaseStudyView } from '@/lib/content/caseStudies';
import { localize } from '@/lib/content/localize';
import { getContent, type ContentSnapshot } from '@/lib/content/source';
import type { Industry, Localized, RichTextBlock } from '@/types/content';
import { seoView, type SeoView } from '@/lib/content/seo';

export interface IndustryOfferingView {
  id: string;
  title: string;
  summary: string;
  href: string;
  icon: LucideIcon;
}

export interface IndustryView {
  slug: string;
  href: string;
  icon: LucideIcon;
  title: string;
  summary: string;
  body: RichTextBlock[];
  /** Related products first, then related services. */
  offerings: IndustryOfferingView[];
  caseStudies: CaseStudyView[];
  seo: SeoView;
  /** INTERIM English-fallback marker until the Sprint 38 decision. */
  lang?: 'en';
}

const INDUSTRY_ICON_BY_HREF = new Map(industryConfig.map((item) => [item.href, item.icon]));
const INDUSTRY_ORDER = industryConfig.map((item) => item.href);
const OFFERING_ICON_BY_HREF = new Map(
  [...megaMenus.services.items, ...megaMenus.products.items].map((item) => [item.href, item.icon]),
);

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

function toView(content: ContentSnapshot, industry: Industry, locale: Locale): IndustryView {
  const href = dynamicRoutes.industry(industry.slug.current);
  const fallback = locale === 'ar' && industry.translation.ar === 'missing';

  const productOfferings = industry.relatedProducts
    .map((reference) => content.products.find((product) => product._id === reference._ref))
    .filter((product) => product !== undefined)
    .map((product) => {
      const productHref = dynamicRoutes.product(product.slug.current);
      return {
        id: product._id,
        title: text(product.name, locale),
        summary: text(product.tagline, locale),
        href: productHref,
        icon: OFFERING_ICON_BY_HREF.get(productHref) ?? Building2,
      };
    });

  const serviceOfferings = industry.relatedServices
    .map((reference) => content.services.find((service) => service._id === reference._ref))
    .filter((service) => service !== undefined)
    .map((service) => {
      const serviceHref = dynamicRoutes.service(service.slug.current);
      return {
        id: service._id,
        title: text(service.title, locale),
        summary: text(service.summary, locale),
        href: serviceHref,
        icon: OFFERING_ICON_BY_HREF.get(serviceHref) ?? Building2,
      };
    });

  return {
    slug: industry.slug.current,
    href,
    icon: INDUSTRY_ICON_BY_HREF.get(href) ?? Building2,
    title: text(industry.title, locale),
    summary: text(industry.summary, locale),
    body: text(industry.body, locale),
    offerings: [...productOfferings, ...serviceOfferings],
    caseStudies: caseStudiesForIndustry(content, industry._id, locale),
    seo: seoView(industry, locale),
    lang: fallback ? 'en' : undefined,
  };
}

// Confirmed order from the site config; unknown industries go last.
function ordered(content: ContentSnapshot): Industry[] {
  const rank = (industry: Industry) => {
    const index = INDUSTRY_ORDER.indexOf(dynamicRoutes.industry(industry.slug.current));
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };
  return [...content.industries].sort((a, b) => rank(a) - rank(b));
}

/** All industries in the confirmed order. */
export async function getAllIndustries(locale: Locale): Promise<IndustryView[]> {
  const content = await getContent();
  return ordered(content).map((industry) => toView(content, industry, locale));
}

/** One industry by slug, or undefined. */
export async function getIndustryBySlug(
  slug: string,
  locale: Locale,
): Promise<IndustryView | undefined> {
  const content = await getContent();
  const industry = content.industries.find((item) => item.slug.current === slug);
  return industry ? toView(content, industry, locale) : undefined;
}

/** Slugs for static generation. */
export async function getIndustrySlugs(): Promise<string[]> {
  return (await getContent()).industries.map((industry) => industry.slug.current);
}
