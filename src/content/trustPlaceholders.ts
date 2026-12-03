// TEMPORARY (owner request, Sprint 28): number of clearly labelled
// placeholder testimonials and logo tiles shown while approved content is
// collected. They never imitate real people or companies. Placeholders are
// shown only while the matching approved list is empty. They are
// hidden on the live site (src/config/deployment.ts).
export const trustPlaceholders = {
  testimonials: 3,
  logos: 6,
} as const;
