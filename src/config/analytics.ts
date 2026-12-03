// Public IDs of the analytics and advertising tools (Sprint 41). A tool
// without a valid ID stays off. Never use the IDs of the old portfolio.

export interface AnalyticsIds {
  /** Google Analytics 4 measurement ID (G-...). */
  ga4?: string;
  /** Microsoft Clarity project ID. */
  clarity?: string;
  /** Meta Pixel ID (digits only). */
  metaPixel?: string;
}

function validId(value: string | undefined, pattern: RegExp): string | undefined {
  const id = value?.trim();
  return id && pattern.test(id) ? id : undefined;
}

export const analyticsIds: AnalyticsIds = {
  ga4: validId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID, /^G-[A-Z0-9]{6,14}$/),
  clarity: validId(process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID, /^[a-z0-9]{8,14}$/),
  metaPixel: validId(process.env.NEXT_PUBLIC_META_PIXEL_ID, /^\d{10,20}$/),
};
