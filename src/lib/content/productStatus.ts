import type { ProductStatus } from '@/types/content';

/** Which demo call to action a product may show (labels in "ProductCta"). */
export type ProductDemoCta = 'requestDemo' | 'requestPreviewDemo';

/**
 * Status logic (Sprint 21):
 * - concept      → no demo
 * - development  → "Request a Preview Demo" (+ work-in-progress note)
 * - beta / live  → "Request a Demo"
 * Always also requires demoEligible.
 */
export function demoCtaFor(status: ProductStatus, demoEligible: boolean): ProductDemoCta | null {
  if (!demoEligible || status === 'concept') return null;
  return status === 'development' ? 'requestPreviewDemo' : 'requestDemo';
}
