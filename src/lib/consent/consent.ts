// Cookie consent rules (Sprint 40). Pure code: no browser or Node APIs.

export const CONSENT_STORAGE_KEY = 'ajix-consent';
/** Bump when a tool or purpose is added, so that visitors are asked again. */
export const CONSENT_VERSION = 1;
/** Visitors are asked again after this many days. */
export const CONSENT_MAX_AGE_DAYS = 180;

/** Optional purposes. Everything else on the site is strictly necessary. */
export interface ConsentSelection {
  analytics: boolean;
  advertising: boolean;
}

export interface ConsentChoice extends ConsentSelection {
  version: number;
  savedAt: string;
}

export const ACCEPT_ALL: ConsentSelection = { analytics: true, advertising: true };
export const REJECT_ALL: ConsentSelection = { analytics: false, advertising: false };

export function createConsent(selection: ConsentSelection, now: Date): ConsentChoice {
  return {
    version: CONSENT_VERSION,
    savedAt: now.toISOString(),
    analytics: selection.analytics,
    advertising: selection.advertising,
  };
}

/** The stored choice, or null when it is missing, invalid, outdated or expired. */
export function parseConsent(raw: string | null, now: Date): ConsentChoice | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null) return null;

  const { version, savedAt, analytics, advertising } = value as Partial<ConsentChoice>;
  if (version !== CONSENT_VERSION || typeof savedAt !== 'string') return null;

  const age = now.getTime() - new Date(savedAt).getTime();
  if (!(age < CONSENT_MAX_AGE_DAYS * 24 * 60 * 60 * 1000)) return null;

  // Only an explicit "true" counts as consent.
  return { version, savedAt, analytics: analytics === true, advertising: advertising === true };
}
