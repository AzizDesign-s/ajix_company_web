import type { ProductStatus } from '@/types/content';

/** Which demo call to action a product may show (labels in "ProductCta"). */
export type ProductDemoCta = 'requestDemo' | 'requestPreviewDemo';

/** Feature label shown on each module (labels in "ModuleStatus"). */
export type ModuleState = 'available' | 'inPreview' | 'planned';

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

/**
 * Module label logic (Sprint 22):
 * - not built yet                  → Planned
 * - working, product not yet live  → Available in preview
 * - working, product live          → Available
 */
export function moduleStateFor(status: ProductStatus, available: boolean): ModuleState {
  if (!available) return 'planned';
  return status === 'live' ? 'available' : 'inPreview';
}
