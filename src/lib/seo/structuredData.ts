import { shareImages } from '@/config/shareImages';
import { siteConfig } from '@/config/site';
import type { Locale } from '@/i18n/routing';
import type { InsightView } from '@/lib/content/insights';
import type { ProductView } from '@/lib/content/products';
import type { ServiceView } from '@/lib/content/services';
import { localizedPath } from '@/lib/seo/metadata';
import type { ProductStatus } from '@/types/content';

// schema.org data for search engines (Sprint 39). Confirmed facts only: no
// address, phone, social profiles, prices or ratings until they are verified.

export type JsonLdData = Record<string, unknown>;

const CONTEXT = 'https://schema.org';
const UAE = { '@type': 'Country', name: 'United Arab Emirates' };

/** Absolute URL for a site path; complete URLs are returned unchanged. */
export function absoluteUrl(path: string): string {
  return new URL(path, `${siteConfig.url}/`).toString();
}

const ORGANIZATION_ID = absoluteUrl('/#organization');

const organizationReference = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: siteConfig.name,
  url: absoluteUrl('/'),
};

export function organizationData(description: string): JsonLdData {
  return {
    '@context': CONTEXT,
    ...organizationReference,
    description,
    slogan: siteConfig.tagline,
    logo: absoluteUrl('/logo/ajix-full-light.svg'),
    email: siteConfig.contactEmail,
    areaServed: UAE,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: siteConfig.contactEmail,
      availableLanguage: ['en', 'ar'],
    },
  };
}

export function websiteData(): JsonLdData {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: siteConfig.name,
    url: absoluteUrl('/'),
    inLanguage: ['en', 'ar'],
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export function breadcrumbData(
  items: readonly { label: string; href?: string }[],
  locale: Locale,
): JsonLdData {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      // The current page (last item) has no link.
      item: item.href ? absoluteUrl(localizedPath(locale, item.href)) : undefined,
    })),
  };
}

export function serviceData(service: ServiceView, locale: Locale): JsonLdData {
  return {
    '@context': CONTEXT,
    '@type': 'Service',
    name: service.title,
    serviceType: service.title,
    description: service.summary,
    url: absoluteUrl(localizedPath(locale, service.href)),
    provider: organizationReference,
    areaServed: UAE,
  };
}

const RELEASE_STATUS: Record<ProductStatus, string> = {
  concept: 'Concept',
  development: 'In development',
  beta: 'Beta',
  live: 'Published',
};

export function productData(product: ProductView, locale: Locale): JsonLdData {
  const features = product.modules
    .filter((module) => module.state === 'available')
    .map((module) => module.name);

  return {
    '@context': CONTEXT,
    '@type': 'SoftwareApplication',
    name: product.name,
    description: product.summary,
    url: absoluteUrl(localizedPath(locale, product.href)),
    applicationCategory: 'BusinessApplication',
    creativeWorkStatus: RELEASE_STATUS[product.status],
    featureList: features.length > 0 ? features : undefined,
    inLanguage: product.lang ?? locale,
    publisher: organizationReference,
  };
}

export function articleData(post: InsightView, locale: Locale): JsonLdData {
  const contentLocale = post.lang ?? locale;
  return {
    '@context': CONTEXT,
    '@type': post.category === 'news' ? 'NewsArticle' : 'Article',
    headline: post.title,
    description: post.excerpt,
    image: absoluteUrl(post.cover?.src ?? shareImages[contentLocale].url),
    datePublished: post.publishedAt,
    inLanguage: contentLocale,
    mainEntityOfPage: absoluteUrl(localizedPath(locale, post.href)),
    author: post.authorName ? { '@type': 'Person', name: post.authorName } : organizationReference,
    publisher: organizationReference,
  };
}

export function faqData(items: readonly { question: string; answer: string }[]): JsonLdData {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
