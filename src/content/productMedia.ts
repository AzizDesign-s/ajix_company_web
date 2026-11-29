// TEMPORARY, local only (owner requests, Sprints 22–28). Everything here
// must be empty before launch (Sprint 44).

// Number of clearly labelled "Screenshot coming soon" frames per product
// while real screenshots are prepared (never imagery posing as the product).
export const screenshotPlaceholders: Readonly<Record<string, number>> = {
  crm: 3,
  hrms: 3,
};

// Download ids whose files are placeholder PDFs (created by
// scripts/createPlaceholderBrochures.mjs). Remove an id once its real PDF
// replaces the file in public/.
export const placeholderDownloads: readonly string[] = [
  'download-crm-brochure',
  'download-hrms-brochure',
  'download-company-profile',
];
