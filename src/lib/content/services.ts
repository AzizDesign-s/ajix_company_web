import { Code, type LucideIcon } from 'lucide-react';
import { serviceFaqs, services } from '@/content/services';
import { megaMenus } from '@/config/navigation';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { getCaseStudyTeasersForService, type CaseStudyTeaserView } from '@/lib/content/caseStudies';
import { localize } from '@/lib/content/localize';
import type { Localized, RichTextBlock, Service } from '@/types/content';

export interface ServiceFaqView {
  id: string;
  question: string;
  answer: RichTextBlock[];
}

export interface ServiceView {
  slug: string;
  href: string;
  icon: LucideIcon;
  title: string;
  summary: string;
  body: RichTextBlock[];
  deliverables: string[];
  processSteps: string[];
  faqs: ServiceFaqView[];
  /** Approved case studies that used this service (empty hides the section). */
  relatedWork: CaseStudyTeaserView[];
  seoTitle?: string;
  seoDescription?: string;
  /**
   * Set to 'en' when an Arabic page falls back to English source text.
   * INTERIM rule until the untranslated-content decision in Sprint 38.
   */
  lang?: 'en';
}

// Icons are shared with the navigation config so menus and pages match.
const ICON_BY_HREF = new Map(megaMenus.services.items.map((item) => [item.href, item.icon]));

function text<T>(field: Localized<T>, locale: Locale): T {
  return localize(field, locale) ?? field.en;
}

function toView(service: Service, locale: Locale): ServiceView {
  const href = dynamicRoutes.service(service.slug.current);
  const fallback = locale === 'ar' && service.translation.ar === 'missing';

  const faqs = service.faqs
    .map((reference) => serviceFaqs.find((faq) => faq._id === reference._ref))
    .filter((faq) => faq !== undefined)
    .map((faq) => ({
      id: faq._id,
      question: text(faq.question, locale),
      answer: text(faq.answer, locale),
    }));

  return {
    slug: service.slug.current,
    href,
    icon: ICON_BY_HREF.get(href) ?? Code,
    title: text(service.title, locale),
    summary: text(service.summary, locale),
    body: text(service.body, locale),
    deliverables: service.deliverables.map((item) => text(item, locale)),
    processSteps: service.processSteps.map((item) => text(item, locale)),
    faqs,
    relatedWork: getCaseStudyTeasersForService(service._id, locale),
    seoTitle: service.seo?.title ? text(service.seo.title, locale) : undefined,
    seoDescription: service.seo?.description ? text(service.seo.description, locale) : undefined,
    lang: fallback ? 'en' : undefined,
  };
}

/** All services in display order. */
export function getAllServices(locale: Locale): ServiceView[] {
  return [...services].sort((a, b) => a.order - b.order).map((service) => toView(service, locale));
}

/** One service by slug, or undefined when it does not exist. */
export function getServiceBySlug(slug: string, locale: Locale): ServiceView | undefined {
  const service = services.find((item) => item.slug.current === slug);
  return service ? toView(service, locale) : undefined;
}

/** Slugs for static generation. */
export function getServiceSlugs(): string[] {
  return services.map((service) => service.slug.current);
}
