import 'server-only';
import { cache } from 'react';
import { samplesEnabled } from '@/config/deployment';
import { campaigns } from '@/content/campaigns';
import { caseStudies } from '@/content/caseStudies';
import { clientLogos } from '@/content/clientLogos';
import { downloads } from '@/content/downloads';
import { industryContent } from '@/content/industries';
import { insights } from '@/content/insights';
import { jobs } from '@/content/jobs';
import { legalPages } from '@/content/legalPages';
import { products } from '@/content/products';
import { isSampleId } from '@/content/samples';
import { serviceFaqs, services } from '@/content/services';
import { team } from '@/content/team';
import { testimonials } from '@/content/testimonials';
import { applyArabicPolicy } from '@/lib/content/arabicPolicy';
import { CONTENT_QUERY } from '@/lib/content/queries';
import { SANITY_CONTENT_TAG, getSanityConfig } from '@/lib/sanity/config';
import { sanityQuery } from '@/lib/sanity/fetch';
import { readServerEnv } from '@/lib/server/serverEnv';
import type {
  BaseDocument,
  Campaign,
  CaseStudy,
  ClientLogo,
  Download,
  FaqItem,
  Industry,
  Insight,
  Job,
  LegalPage,
  Product,
  Service,
  TeamMember,
  Testimonial,
} from '@/types/content';

export interface ContentSnapshot {
  source: 'local' | 'sanity';
  services: readonly Service[];
  faqs: readonly FaqItem[];
  products: readonly Product[];
  industries: readonly Industry[];
  caseStudies: readonly CaseStudy[];
  insights: readonly Insight[];
  jobs: readonly Job[];
  campaigns: readonly Campaign[];
  legalPages: readonly LegalPage[];
  team: readonly TeamMember[];
  testimonials: readonly Testimonial[];
  clientLogos: readonly ClientLogo[];
  downloads: readonly Download[];
}

// Local files: the fallback when Sanity is not configured, and the fixed
// content used by the automated tests (CONTENT_SOURCE=local).
const LOCAL: ContentSnapshot = {
  source: 'local',
  services,
  faqs: serviceFaqs,
  products,
  industries: industryContent,
  caseStudies,
  insights,
  jobs,
  campaigns,
  legalPages,
  team,
  testimonials,
  clientLogos,
  downloads,
};

async function loadSnapshot(): Promise<ContentSnapshot> {
  const config = getSanityConfig();
  if (!config) return LOCAL;
  const result = await sanityQuery<Omit<ContentSnapshot, 'source'>>(config, CONTENT_QUERY, [
    SANITY_CONTENT_TAG,
  ]);
  return { source: 'sanity', ...result };
}

// Until a legal page exists in Sanity, its labelled draft is shown (Sprint 40).
function withLegalDrafts(pages: readonly LegalPage[]): LegalPage[] {
  return legalPages.map((draft) => pages.find((page) => page.kind === draft.kind) ?? draft);
}

/**
 * All public content, from Sanity when configured or the local files
 * otherwise. Unapproved Arabic is removed here, so every page follows the
 * same rule. Deduplicated per request; Sanity responses are cached by Next.js
 * until the webhook revalidates them. If Sanity is configured but fails, this
 * throws instead of silently showing local sample content.
 */
export const getContent = cache(async (): Promise<ContentSnapshot> => {
  const snapshot = await loadSnapshot();
  const showDrafts = readServerEnv('SHOW_ARABIC_DRAFTS') === 'true';
  // Samples never leave this computer (Sprint 44).
  const apply = <T extends Pick<BaseDocument, '_id' | 'translation'>>(
    documents: readonly T[],
  ): T[] =>
    documents
      .filter((document) => samplesEnabled || !isSampleId(document._id))
      .map((document) => applyArabicPolicy(document, showDrafts));

  return {
    source: snapshot.source,
    services: apply(snapshot.services),
    faqs: apply(snapshot.faqs),
    products: apply(snapshot.products),
    industries: apply(snapshot.industries),
    caseStudies: apply(snapshot.caseStudies),
    insights: apply(snapshot.insights),
    jobs: apply(snapshot.jobs),
    campaigns: apply(snapshot.campaigns),
    legalPages: apply(withLegalDrafts(snapshot.legalPages)),
    team: apply(snapshot.team),
    testimonials: apply(snapshot.testimonials),
    clientLogos: apply(snapshot.clientLogos),
    downloads: apply(snapshot.downloads),
  };
});
