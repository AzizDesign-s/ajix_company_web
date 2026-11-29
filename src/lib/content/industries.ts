import { Building2, type LucideIcon } from 'lucide-react';
import { industryContent } from '@/content/industries';
import { products } from '@/content/products';
import { services } from '@/content/services';
import { industries as industryConfig } from '@/config/industries';
import { megaMenus } from '@/config/navigation';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { getCaseStudiesForIndustry, type CaseStudyView } from '@/lib/content/caseStudies';
import { localize } from '@/lib/content/localize';
import type { Industry, Localized, RichTextBlock } from '@/types/content';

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
  /** INTERIM English-fallback marker until the Sprint 38 decision. */
  lang?: 'en';
}

const INDUSTRY_ICON_BY_HREF = new Map(industryConfig.map((item) => [item.href, item.icon]));
const OFFERING_ICON_BY_HREF = new Map(
  [...megaMenus.services.items, ...megaMenus.products.items].map((item) => [item.href, item.icon]),
);

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

function toView(industry: Industry, locale: Locale): IndustryView {
  const href = dynamicRoutes.industry(industry.slug.current);
  const fallback = locale === 'ar' && industry.translation.ar === 'missing';

  const productOfferings = industry.relatedProducts
    .map((reference) => products.find((product) => product._id === reference._ref))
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
    .map((reference) => services.find((service) => service._id === reference._ref))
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
    caseStudies: getCaseStudiesForIndustry(industry._id, locale),
    lang: fallback ? 'en' : undefined,
  };
}

/** All industries in the confirmed order. */
export function getAllIndustries(locale: Locale): IndustryView[] {
  return industryContent.map((industry) => toView(industry, locale));
}

/** One industry by slug, or undefined. */
export function getIndustryBySlug(slug: string, locale: Locale): IndustryView | undefined {
  const industry = industryContent.find((item) => item.slug.current === slug);
  return industry ? toView(industry, locale) : undefined;
}

/** Slugs for static generation. */
export function getIndustrySlugs(): string[] {
  return industryContent.map((industry) => industry.slug.current);
}
