import type { AnalyticsIds } from '@/config/analytics';
import type { BookingTopic } from '@/config/booking';
import { cleanLeadSource, readCampaignTags, type LeadSource } from '@/lib/analytics/leadSource';
import { REJECT_ALL, type ConsentSelection } from '@/lib/consent/consent';
import type { LeadIntent } from '@/lib/contact/leadRules';

// Browser-only analytics code (Sprint 41). Nothing loads or is sent until
// syncAnalytics() is called with the visitor's consent.

type Tool = keyof AnalyticsIds;
type Purpose = keyof ConsentSelection;
type FormName = 'contact' | 'application';

interface ClarityFunction {
  (...args: unknown[]): void;
  q?: unknown[];
}

interface MetaFunction {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: MetaFunction;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    clarity?: ClarityFunction;
    fbq?: MetaFunction;
    _fbq?: MetaFunction;
  }
}

/**
 * Every event the site can send. Never add names, contact details, messages
 * or enquiry references.
 */
export interface AnalyticsEvents {
  /** An enquiry the server confirmed as stored: the real conversion. */
  generate_lead: {
    event_id: string;
    enquiry_type: LeadIntent;
    service?: string;
    product?: string;
    site_language: string;
  };
  /** A stored job application (never for sample vacancies). */
  job_application: { event_id: string; job: string; site_language: string };
  /** A form was sent; not yet a conversion. */
  form_attempt: { form: FormName };
  form_error: { form: FormName; reason: string };
  booking_open: { topic: BookingTopic; method: 'embed' | 'new_tab' };
  /** Reported by the Calendly page; not a verified booking. */
  booking_reported: { topic: BookingTopic };
  contact_click: { method: 'whatsapp' | 'email' };
  file_download: { file_name: string };
}

const PURPOSE: Record<Tool, Purpose> = {
  ga4: 'analytics',
  clarity: 'analytics',
  metaPixel: 'advertising',
};

const CAMPAIGN_KEY = 'ajix-campaign';

const STORED_BY_PURPOSE: Record<Purpose, { cookies: RegExp; keys: readonly string[] }> = {
  analytics: { cookies: /^(_ga|_gid|_gat|_clck|_clsk)/, keys: ['_cltk', CAMPAIGN_KEY] },
  advertising: {
    cookies: /^(_fbp|_fbc)$/,
    keys: ['lastExternalReferrer', 'lastExternalReferrerTime'],
  },
};

const started = new Map<Tool, string>();
const viewed: { ga4?: string; metaPixel?: string } = {};
let allowed: ConsentSelection = REJECT_ALL;
// Kept in memory only, until the visitor allows analytics.
let campaign: LeadSource | undefined;

// ── Loading ───────────────────────────────────────────────────────────────

function addScript(tool: Tool, src: string, preview: boolean) {
  const script = document.createElement('script');
  // Browsers never download a script of an unknown type (preview page).
  if (preview) script.type = 'text/plain';
  script.async = true;
  script.dataset.analytics = tool;
  script.src = src;
  document.head.append(script);
}

const gtag: (...args: unknown[]) => void = function () {
  window.dataLayer ??= [];
  // eslint-disable-next-line prefer-rest-params -- Google only accepts the arguments object.
  window.dataLayer.push(arguments);
};

function startGa4(id: string, preview: boolean) {
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('js', new Date());
  gtag('config', id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  addScript('ga4', `https://www.googletagmanager.com/gtag/js?id=${id}`, preview);
}

function startClarity(id: string, preview: boolean) {
  const stub: ClarityFunction = (...args: unknown[]) => {
    stub.q ??= [];
    stub.q.push(args);
  };
  window.clarity ??= stub;
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  addScript('clarity', `https://www.clarity.ms/tag/${id}`, preview);
}

function startMetaPixel(id: string, preview: boolean) {
  if (!window.fbq) {
    const stub: MetaFunction = ((...args: unknown[]) => {
      if (stub.callMethod) stub.callMethod(...args);
      else stub.queue.push(args);
    }) as MetaFunction;
    stub.queue = [];
    stub.push = stub;
    stub.loaded = true;
    stub.version = '2.0';
    // Page views are sent by trackPageView().
    stub.disablePushState = true;
    window.fbq = stub;
    window._fbq ??= stub;
  }
  // No automatic button or form events.
  window.fbq('set', 'autoConfig', false, id);
  window.fbq('init', id);
  addScript('metaPixel', 'https://connect.facebook.net/en_US/fbevents.js', preview);
}

const START: Record<Tool, (id: string, preview: boolean) => void> = {
  ga4: startGa4,
  clarity: startClarity,
  metaPixel: startMetaPixel,
};

// ── Withdrawal ────────────────────────────────────────────────────────────

function stopTool(tool: Tool, id: string) {
  if (tool === 'ga4') {
    Object.assign(window, { [`ga-disable-${id}`]: true });
    gtag('consent', 'update', { analytics_storage: 'denied' });
  }
  if (tool === 'clarity') {
    window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
  }
  if (tool === 'metaPixel') window.fbq?.('consent', 'revoke');
  started.delete(tool);
}

function clearStored(purpose: Purpose) {
  const { cookies, keys } = STORED_BY_PURPOSE[purpose];
  const labels = window.location.hostname.split('.');
  const domains = labels.slice(0, -1).map((_, index) => labels.slice(index).join('.'));

  for (const entry of document.cookie.split(';')) {
    const name = (entry.split('=')[0] ?? '').trim();
    if (!cookies.test(name)) continue;
    document.cookie = `${name}=; path=/; max-age=0`;
    for (const domain of domains) {
      document.cookie = `${name}=; path=/; domain=${domain}; max-age=0`;
    }
  }

  try {
    for (const key of keys) {
      window.sessionStorage.removeItem(key);
      window.localStorage.removeItem(key);
    }
  } catch {
    // Browser storage is blocked, so nothing was stored.
  }
}

// ── Campaign source ───────────────────────────────────────────────────────

/** Remembers the tags of the current address in memory; stores nothing. */
export function noteCampaign() {
  campaign = readCampaignTags(new URLSearchParams(window.location.search)) ?? campaign;
}

// Without analytics consent there is no campaign source.
function getCampaign(): LeadSource | undefined {
  if (!allowed.analytics) return undefined;
  try {
    if (campaign) {
      window.sessionStorage.setItem(CAMPAIGN_KEY, JSON.stringify(campaign));
    } else {
      const stored: unknown = JSON.parse(window.sessionStorage.getItem(CAMPAIGN_KEY) ?? 'null');
      if (typeof stored === 'object' && stored !== null) campaign = cleanLeadSource(stored);
    }
  } catch {
    // Browser storage is blocked or the value is damaged: keep the memory value.
  }
  return campaign;
}

/** Adds the campaign tags to an enquiry, only with analytics consent. */
export function addLeadSource(data: FormData) {
  const current = getCampaign();
  if (current?.source) data.set('utmSource', current.source);
  if (current?.medium) data.set('utmMedium', current.medium);
  if (current?.campaign) data.set('utmCampaign', current.campaign);
}

// ── Events ────────────────────────────────────────────────────────────────

/** Sends an event to the tools the visitor allowed; otherwise does nothing. */
export function trackEvent<Name extends keyof AnalyticsEvents>(
  name: Name,
  params: AnalyticsEvents[Name],
) {
  if (started.has('ga4')) gtag('event', name, params);
  if (started.has('clarity')) window.clarity?.('event', name);
  // Meta receives confirmed enquiries only. The ID lets Meta drop duplicates.
  if (started.has('metaPixel') && name === 'generate_lead') {
    const lead = params as AnalyticsEvents['generate_lead'];
    window.fbq?.(
      'track',
      'Lead',
      { content_category: lead.enquiry_type },
      { eventID: lead.event_id },
    );
  }
}

function cleanReferrer(): string {
  if (!document.referrer) return '';
  try {
    const url = new URL(document.referrer);
    return url.origin + url.pathname;
  } catch {
    return '';
  }
}

/** Sends one page view per page and tool, without query strings. */
export function trackPageView(pathname: string) {
  const current = getCampaign();

  if (started.has('ga4') && viewed.ga4 !== pathname) {
    const previous = viewed.ga4;
    viewed.ga4 = pathname;
    const url = new URL(pathname, window.location.origin);
    if (!previous && current) {
      if (current.source) url.searchParams.set('utm_source', current.source);
      if (current.medium) url.searchParams.set('utm_medium', current.medium);
      if (current.campaign) url.searchParams.set('utm_campaign', current.campaign);
    }
    gtag('set', {
      page_location: url.toString(),
      page_referrer: previous ? window.location.origin + previous : cleanReferrer(),
    });
    gtag('event', 'page_view');
  }

  if (started.has('metaPixel') && viewed.metaPixel !== pathname) {
    viewed.metaPixel = pathname;
    // Meta reads the full address, which contains the words on the search page.
    if (!pathname.endsWith('/search')) window.fbq?.('track', 'PageView');
  }
}

function handleClick(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement)) return;
  if (link.hostname === 'wa.me') trackEvent('contact_click', { method: 'whatsapp' });
  else if (link.protocol === 'mailto:') trackEvent('contact_click', { method: 'email' });
  else if (link.hasAttribute('download')) {
    trackEvent('file_download', { file_name: link.pathname.split('/').pop() ?? '' });
  }
}

// ── Consent ───────────────────────────────────────────────────────────────

/**
 * Starts the allowed tools and stops the others. Withdrawing a permission
 * reloads the page, because a loaded script cannot be removed.
 */
export function syncAnalytics(ids: AnalyticsIds, selection: ConsentSelection, preview: boolean) {
  allowed = selection;

  let withdrawn = false;
  for (const [tool, id] of [...started]) {
    if (selection[PURPOSE[tool]]) continue;
    stopTool(tool, id);
    withdrawn = true;
  }
  for (const purpose of ['analytics', 'advertising'] as const) {
    if (!selection[purpose]) clearStored(purpose);
  }
  if (withdrawn) {
    window.location.reload();
    return;
  }

  for (const tool of ['ga4', 'clarity', 'metaPixel'] as const) {
    const id = ids[tool];
    if (!id || started.has(tool) || !selection[PURPOSE[tool]]) continue;
    started.set(tool, id);
    START[tool](id, preview);
  }
  // Adding the same listener again has no effect.
  if (started.size > 0) document.addEventListener('click', handleClick);
}
