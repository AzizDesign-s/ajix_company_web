import type { CaseStudy } from '@/types/content';

// Local case studies in the CMS contract shape. Add an entry ONLY when the
// client approved publication (publicationApproved: true) and outcomes are
// verified. Read only through src/lib/content/caseStudies.ts.
// Replaced by Sanity queries in Sprint 37.
export const caseStudies: readonly CaseStudy[] = [];
