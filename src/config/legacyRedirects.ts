// Old portfolio URLs on ajixtech.com (reference repo at f930ce2) and their new
// addresses. Every old page is listed individually; there is no blanket rule.
// See docs/MIGRATION_PLAN.md.

interface LegacyRedirect {
  source: string;
  destination: string;
}

// Approved case studies that kept their slug.
const PROJECTS_WITH_CASE_STUDY = [
  'qr-ordering-digital-system',
  'dubai-sky-taxi',
  'apex-driveos',
  'albatographia',
];

// Old projects without an approved case study.
const PROJECTS_WITHOUT_CASE_STUDY = [
  'smart-hr-management-system',
  'clinic-patient-management-system',
  'logistics-fleet-dashboard',
  'retail-pos-system',
  'insurance-claims-portal',
  'bmw-m-dashboard-simulator',
  'portfolio-analytics-widget',
  'recipe-finder-app',
  'event-booking-platform',
  'fitness-tracker-dashboard',
  'elysian-realty',
  'aurora-music-festival',
  'nova-studio-portfolio',
  'horizon-travel-experience',
  'lumen-product-launch',
  'solace-wellness-branding',
  'forge-coffee-co-branding',
  'vertex-fitness-branding',
  'atlas-finance-branding',
];

export const legacyRedirects: readonly LegacyRedirect[] = [
  { source: '/projects', destination: '/en/work' },
  ...PROJECTS_WITH_CASE_STUDY.map((slug) => ({
    source: `/projects/${slug}`,
    destination: `/en/work/${slug}`,
  })),
  ...PROJECTS_WITHOUT_CASE_STUDY.map((slug) => ({
    source: `/projects/${slug}`,
    destination: '/en/work',
  })),
  { source: '/products/showroom-garage-crm', destination: '/en/products/crm' },
];
