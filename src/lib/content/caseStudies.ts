import { caseStudies } from '@/content/caseStudies';
import { dynamicRoutes } from '@/config/routes';
import type { Locale } from '@/i18n/routing';
import { localize } from '@/lib/content/localize';
import type { CaseStudy, Reference } from '@/types/content';

export interface CaseStudyTeaserView {
  slug: string;
  href: string;
  title: string;
  summary: string;
}

/** True only for an existing case study the client approved for publication. */
function isPublishable(item: CaseStudy | undefined): item is CaseStudy {
  return item !== undefined && item.publicationApproved;
}

/**
 * Resolves case-study references to published teasers. Unapproved or
 * missing case studies are dropped, so nothing unverified can appear.
 */
export function getCaseStudyTeasers(
  references: readonly Reference[],
  locale: Locale,
): CaseStudyTeaserView[] {
  return references
    .map((reference) => caseStudies.find((item) => item._id === reference._ref))
    .filter(isPublishable)
    .map((item) => ({
      slug: item.slug.current,
      href: dynamicRoutes.caseStudy(item.slug.current),
      title: localize(item.title, locale) ?? item.title.en,
      summary: localize(item.summary, locale) ?? item.summary.en,
    }));
}
