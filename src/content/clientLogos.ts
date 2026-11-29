import type { ClientLogo } from '@/types/content';

// Approved client logos only (consentConfirmed: true). Files go in
// public/images/clients/. Read only through src/lib/content/trust.ts.
// While empty, the homepage shows labelled "Client logo" tiles.
export const clientLogos: readonly ClientLogo[] = [];
