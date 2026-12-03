import type { MetadataRoute } from 'next';
import { dynamicRoutes, staticRoutes } from '@/config/routes';
import { sampleJobs } from '@/content/careersPlaceholders';
import { sampleInsights } from '@/content/insightsPlaceholders';
import { routing } from '@/i18n/routing';
import { isCampaignActive } from '@/lib/content/campaigns';
import { isJobOpen } from '@/lib/content/jobs';
import { isLegalPageReviewed, legalPaths } from '@/lib/content/legalPages';
import { getContent } from '@/lib/content/source';
import { localizedPath } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/seo/structuredData';
import type { SluggedDocument } from '@/types/content';

// Rebuilt at most hourly, so closed jobs and ended campaigns drop out.
export const revalidate = 3600;

// Search and the component preview are never listed. Legal pages are listed
// once they are reviewed.
const STATIC_PATHS = [
  staticRoutes.home,
  staticRoutes.services,
  staticRoutes.products,
  staticRoutes.productCompare,
  staticRoutes.about,
  staticRoutes.work,
  staticRoutes.industries,
  staticRoutes.careers,
  staticRoutes.contact,
  staticRoutes.bookAppointment,
];

/** One entry per available language, each linking to all its versions. */
function entries(path: string, hasArabic = true, lastModified?: string): MetadataRoute.Sitemap {
  const locales = routing.locales.filter((locale) => locale !== 'ar' || hasArabic);
  const languages: Record<string, string> = {
    'x-default': absoluteUrl(localizedPath(routing.defaultLocale, path)),
  };
  for (const locale of locales) {
    languages[locale] = absoluteUrl(localizedPath(locale, path));
  }
  return locales.map((locale) => ({
    url: absoluteUrl(localizedPath(locale, path)),
    lastModified,
    alternates: { languages },
  }));
}

function documentEntries<T extends SluggedDocument>(
  documents: readonly T[],
  toPath: (document: T) => string,
): MetadataRoute.Sitemap {
  return documents
    .filter((document) => document.seo?.noIndex !== true)
    .flatMap((document) =>
      entries(toPath(document), document.translation.ar === 'approved', document._updatedAt),
    );
}

const bySlug = (toPath: (slug: string) => string) => (document: SluggedDocument) =>
  toPath(document.slug.current);

// Published, indexable content only (Sprint 39).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getContent();
  const caseStudies = content.caseStudies.filter(
    (item) => item.publicationApproved && Boolean(item.coverImage),
  );
  const insights = content.insights.filter(
    (item) => item.publicationApproved && !sampleInsights.includes(item._id),
  );
  const jobs = content.jobs.filter((job) => isJobOpen(job) && !sampleJobs.includes(job._id));
  const campaigns = content.campaigns.filter((campaign) => isCampaignActive(campaign));
  const legalPages = content.legalPages.filter((page) => isLegalPageReviewed(page));

  return [
    ...STATIC_PATHS.flatMap((path) => entries(path)),
    // The insights page is listed once it has a real post.
    ...(insights.length > 0 ? entries(staticRoutes.insights) : []),
    ...documentEntries(content.services, bySlug(dynamicRoutes.service)),
    ...documentEntries(content.products, bySlug(dynamicRoutes.product)),
    ...documentEntries(content.industries, bySlug(dynamicRoutes.industry)),
    ...documentEntries(caseStudies, bySlug(dynamicRoutes.caseStudy)),
    ...documentEntries(insights, bySlug(dynamicRoutes.insight)),
    ...documentEntries(jobs, bySlug(dynamicRoutes.job)),
    ...documentEntries(campaigns, bySlug(dynamicRoutes.campaign)),
    ...documentEntries(legalPages, (page) => legalPaths[page.kind]),
  ];
}
