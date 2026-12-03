import { Code, type LucideIcon } from 'lucide-react';
import { megaMenus } from '@/config/navigation';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { caseStudyTeasersForService, type CaseStudyTeaserView } from '@/lib/content/caseStudies';
import { localize } from '@/lib/content/localize';
import { getContent, type ContentSnapshot } from '@/lib/content/source';
import type { Localized, RichTextBlock, Service } from '@/types/content';
import { seoView, type SeoView } from '@/lib/content/seo';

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
  seo: SeoView;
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

function toView(content: ContentSnapshot, service: Service, locale: Locale): ServiceView {
  const href = dynamicRoutes.service(service.slug.current);
  const fallback = locale === 'ar' && service.translation.ar === 'missing';

  const faqs = service.faqs
    .map((reference) => content.faqs.find((faq) => faq._id === reference._ref))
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
    relatedWork: caseStudyTeasersForService(content, service._id, locale),
    seo: seoView(service, locale),
    lang: fallback ? 'en' : undefined,
  };
}

/** All services in display order. */
export async function getAllServices(locale: Locale): Promise<ServiceView[]> {
  const content = await getContent();
  return [...content.services]
    .sort((a, b) => a.order - b.order)
    .map((service) => toView(content, service, locale));
}

/** One service by slug, or undefined when it does not exist. */
export async function getServiceBySlug(
  slug: string,
  locale: Locale,
): Promise<ServiceView | undefined> {
  const content = await getContent();
  const service = content.services.find((item) => item.slug.current === slug);
  return service ? toView(content, service, locale) : undefined;
}

/** Slugs for static generation. */
export async function getServiceSlugs(): Promise<string[]> {
  return (await getContent()).services.map((service) => service.slug.current);
}
