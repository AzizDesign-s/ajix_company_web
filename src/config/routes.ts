// Locale-agnostic route map. Always render these through the Link from
// '@/i18n/navigation', which adds the /en or /ar prefix automatically.
// Pages are implemented in their own sprints; a route listed here does not
// exist until its sprint ships.

export const staticRoutes = {
  home: '/',
  services: '/services',
  products: '/products',
  productCompare: '/products/compare',
  about: '/about',
  work: '/work',
  industries: '/industries',
  insights: '/insights',
  careers: '/careers',
  contact: '/contact',
  bookAppointment: '/book-appointment',
  privacyPolicy: '/privacy-policy',
  termsAndConditions: '/terms-and-conditions',
  search: '/search',
  /** Internal component preview; never linked, removed at launch (Sprint 44). */
  designSystem: '/design-system',
} as const;

export type StaticRouteKey = keyof typeof staticRoutes;

export const dynamicRoutes = {
  service: (slug: string) => `/services/${slug}`,
  product: (slug: string) => `/products/${slug}`,
  caseStudy: (slug: string) => `/work/${slug}`,
  industry: (slug: string) => `/industries/${slug}`,
  insight: (slug: string) => `/insights/${slug}`,
  job: (slug: string) => `/careers/${slug}`,
  campaign: (slug: string) => `/campaigns/${slug}`,
} as const;

// Slugs that CMS editors must never use, because a static route already
// occupies that path.
export const reservedSlugs: Readonly<Record<'product', readonly string[]>> = {
  product: ['compare'],
};

// Routes that must always carry noindex and stay out of the sitemap.
export const alwaysNoIndexRoutes: readonly string[] = [
  staticRoutes.search,
  staticRoutes.designSystem,
];
