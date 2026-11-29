// Stable URL slugs (English, shared by both locales). Changing one later
// requires a redirect.
export const serviceSlugs = {
  customSoftware: 'custom-software-development',
  customWebsites: 'custom-website-solutions',
  uiUxDesign: 'ui-ux-product-design',
  digitalMarketing: 'digital-marketing',
  graphicDesign: 'corporate-graphic-design',
} as const;

export const productSlugs = {
  crm: 'crm',
  hrms: 'hrms',
} as const;

// Confirmed target industries (Sprint 15).
export const industrySlugs = {
  automotive: 'automotive',
  realEstate: 'real-estate',
  hospitality: 'hospitality',
  retail: 'retail',
  interiorDesign: 'interior-design',
} as const;
