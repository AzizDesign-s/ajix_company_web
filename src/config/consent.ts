import { analyticsIds } from '@/config/analytics';

// The cookie banner is shown as soon as one optional tool is configured
// (Sprint 41). Without optional cookies there is nothing to ask.
export const cookieConsentEnabled = Object.values(analyticsIds).some(Boolean);
