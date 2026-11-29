import type { Testimonial } from '@/types/content';

// Approved testimonials only (consentConfirmed: true, written permission).
// Read only through src/lib/content/trust.ts. While empty, the homepage
// shows clearly labelled placeholders (src/content/trustPlaceholders.ts).
export const testimonials: readonly Testimonial[] = [];
