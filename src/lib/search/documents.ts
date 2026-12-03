import 'server-only';
import { cache } from 'react';
import { getTranslations } from 'next-intl/server';
import { staticRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { getAllCaseStudies } from '@/lib/content/caseStudies';
import { getAllIndustries } from '@/lib/content/industries';
import { getAllInsights } from '@/lib/content/insights';
import { getOpenJobs } from '@/lib/content/jobs';
import { getAllProducts } from '@/lib/content/products';
import { getAllServices } from '@/lib/content/services';
import { prepareDocument, type PreparedDocument, type SearchDocument } from '@/lib/search/engine';
import type { RichTextBlock } from '@/types/content';

function blocksText(blocks: readonly RichTextBlock[]): string {
  return blocks
    .flatMap((block) => (block.children as { text?: string }[] | undefined) ?? [])
    .map((child) => child.text ?? '')
    .join(' ');
}

function page(id: string, href: string, title: string, summary: string): SearchDocument {
  return { id: `page-${id}`, type: 'page', href, title, summary, body: '' };
}

// Published content only: no drafts, samples, closed jobs or noindex routes.
async function buildDocuments(locale: Locale): Promise<SearchDocument[]> {
  const [
    servicesPage,
    productsPage,
    compare,
    about,
    work,
    industriesPage,
    careers,
    insightsPage,
    contact,
    booking,
  ] = await Promise.all([
    getTranslations({ locale, namespace: 'ServicesPage' }),
    getTranslations({ locale, namespace: 'ProductsPage' }),
    getTranslations({ locale, namespace: 'ProductCompare' }),
    getTranslations({ locale, namespace: 'About' }),
    getTranslations({ locale, namespace: 'WorkPage' }),
    getTranslations({ locale, namespace: 'IndustriesPage' }),
    getTranslations({ locale, namespace: 'CareersPage' }),
    getTranslations({ locale, namespace: 'InsightsPage' }),
    getTranslations({ locale, namespace: 'ContactPage' }),
    getTranslations({ locale, namespace: 'BookingPage' }),
  ]);

  const [serviceViews, productViews, caseStudyViews, industryViews, insightViews, jobViews] =
    await Promise.all([
      getAllServices(locale),
      getAllProducts(locale),
      getAllCaseStudies(locale),
      getAllIndustries(locale),
      getAllInsights(locale),
      getOpenJobs(locale),
    ]);

  const pages: SearchDocument[] = [
    page(
      'services',
      staticRoutes.services,
      servicesPage('metaTitle'),
      servicesPage('metaDescription'),
    ),
    page(
      'products',
      staticRoutes.products,
      productsPage('metaTitle'),
      productsPage('metaDescription'),
    ),
    page('compare', staticRoutes.productCompare, compare('metaTitle'), compare('metaDescription')),
    page('about', staticRoutes.about, about('metaTitle'), about('metaDescription')),
    page('work', staticRoutes.work, work('metaTitle'), work('metaDescription')),
    page(
      'industries',
      staticRoutes.industries,
      industriesPage('metaTitle'),
      industriesPage('metaDescription'),
    ),
    page('careers', staticRoutes.careers, careers('metaTitle'), careers('metaDescription')),
    page(
      'insights',
      staticRoutes.insights,
      insightsPage('metaTitle'),
      insightsPage('metaDescription'),
    ),
    page('contact', staticRoutes.contact, contact('metaTitle'), contact('metaDescription')),
    page('booking', staticRoutes.bookAppointment, booking('metaTitle'), booking('metaDescription')),
  ];

  const services: SearchDocument[] = serviceViews.map((service) => ({
    id: `service-${service.slug}`,
    type: 'service',
    href: service.href,
    title: service.title,
    summary: service.summary,
    body: [
      blocksText(service.body),
      ...service.deliverables,
      ...service.processSteps,
      ...service.faqs.map((faq) => faq.question),
    ].join(' '),
    titleLang: service.lang,
    summaryLang: service.lang,
  }));

  const products: SearchDocument[] = productViews.map((product) => ({
    id: `product-${product.slug}`,
    type: 'product',
    href: product.href,
    title: product.name,
    summary: product.summary,
    body: [
      product.tagline,
      product.bestFor ?? '',
      product.helpsYou ?? '',
      blocksText(product.body),
      ...product.modules.flatMap((module) => [module.name, module.description]),
    ].join(' '),
    titleLang: product.lang,
    summaryLang: product.lang,
  }));

  const caseStudies: SearchDocument[] = caseStudyViews.map((item) => ({
    id: `case-${item.slug}`,
    type: 'caseStudy',
    href: item.href,
    title: item.title,
    summary: item.summary,
    body: [blocksText(item.body), ...item.services.map((service) => service.title)].join(' '),
    titleLang: item.titleLang,
  }));

  const industries: SearchDocument[] = industryViews.map((industry) => ({
    id: `industry-${industry.slug}`,
    type: 'industry',
    href: industry.href,
    title: industry.title,
    summary: industry.summary,
    body: blocksText(industry.body),
    titleLang: industry.lang,
    summaryLang: industry.lang,
  }));

  const insights: SearchDocument[] = insightViews
    .filter((post) => !post.isSample)
    .map((post) => ({
      id: `insight-${post.slug}`,
      type: 'insight',
      href: post.href,
      title: post.title,
      summary: post.excerpt,
      body: blocksText(post.body),
    }));

  const jobs: SearchDocument[] = jobViews
    .filter((job) => !job.isSample)
    .map((job) => ({
      id: `job-${job.slug}`,
      type: 'job',
      href: job.href,
      title: job.title,
      summary: job.summary,
      body: [
        careers(`departments.${job.department}`),
        careers(`employmentTypes.${job.employmentType}`),
        job.location,
        blocksText(job.body),
      ].join(' '),
    }));

  return [...pages, ...services, ...products, ...caseStudies, ...industries, ...insights, ...jobs];
}

/**
 * Search index for one locale, built per request from the cached content
 * (Sprint 37), so newly published Sanity content is searchable after the
 * webhook revalidates it.
 */
export const getSearchIndex = cache(async (locale: Locale): Promise<PreparedDocument[]> => {
  return (await buildDocuments(locale)).map(prepareDocument);
});
