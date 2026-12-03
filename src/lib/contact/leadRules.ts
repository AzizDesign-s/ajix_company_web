// Shared (browser + server) rules for contact enquiries (Sprint 33). Pure
// code only: no secrets and no Node APIs.

export const LEAD_INTENTS = ['quote', 'product', 'general', 'partnership'] as const;
export type LeadIntent = (typeof LEAD_INTENTS)[number];

export const BUDGET_OPTIONS = [
  'under10k',
  'from10to25k',
  'from25to50k',
  'from50to100k',
  'over100k',
  'notSure',
] as const;
export const TIMELINE_OPTIONS = ['asap', 'oneToThree', 'threeToSix', 'flexible'] as const;
export const TEAM_SIZE_OPTIONS = ['upTo10', 'from11to50', 'from51to200', 'over200'] as const;
export const PARTNERSHIP_OPTIONS = ['agency', 'reseller', 'technology', 'other'] as const;
export const NOT_SURE_SERVICE = 'notSure';

export const LEAD_LIMITS = {
  fullName: 100,
  email: 254,
  phone: 30,
  company: 150,
  website: 300,
  message: 3000,
} as const;
export const MESSAGE_MIN = 10;
/** Bump when the consent wording changes. */
export const LEAD_CONSENT_VERSION = 'contact-enquiry-2026-12-03';
/** Owner decision (Sprint 40), pending legal review. Also stated in the texts. */
export const LEAD_RETENTION_MONTHS = 12;

export type LeadField =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'company'
  | 'service'
  | 'budget'
  | 'timeline'
  | 'product'
  | 'teamSize'
  | 'partnershipType'
  | 'website'
  | 'message'
  | 'consent';

/** Display order, used to focus the first invalid field. */
export const LEAD_FIELD_ORDER: readonly LeadField[] = [
  'fullName',
  'email',
  'phone',
  'company',
  'service',
  'budget',
  'timeline',
  'product',
  'teamSize',
  'partnershipType',
  'website',
  'message',
  'consent',
];

const INTENT_FIELDS: Record<LeadIntent, readonly LeadField[]> = {
  quote: ['company', 'service', 'budget', 'timeline'],
  product: ['company', 'product', 'teamSize'],
  general: ['company'],
  partnership: ['company', 'partnershipType', 'website'],
};

/** Intent-specific fields shown (and accepted) for an enquiry type. */
export function fieldsForIntent(intent: LeadIntent): readonly LeadField[] {
  return INTENT_FIELDS[intent];
}

export function isLeadIntent(value: unknown): value is LeadIntent {
  return typeof value === 'string' && (LEAD_INTENTS as readonly string[]).includes(value);
}

export type LeadFieldErrorCode = 'required' | 'invalid' | 'tooLong' | 'tooShort';
export type LeadFieldErrors = Partial<Record<LeadField, LeadFieldErrorCode>>;

export interface LeadInput {
  intent: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  budget: string;
  timeline: string;
  product: string;
  teamSize: string;
  partnershipType: string;
  website: string;
  message: string;
  consent: boolean;
}

export interface LeadOptions {
  serviceSlugs: readonly string[];
  productSlugs: readonly string[];
}

export type LeadErrorCode =
  'invalid' | 'rateLimited' | 'tooLarge' | 'forbidden' | 'botCheck' | 'server';

export type LeadResponse =
  { ok: true; reference: string } | { ok: false; error: LeadErrorCode; fields?: LeadFieldErrors };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9 ()-]{6,30}$/;

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Reads the enquiry fields from FormData (same names in form and API). */
export function readLeadInput(data: FormData): LeadInput {
  const text = (name: string) => {
    const entry = data.get(name);
    return typeof entry === 'string' ? entry.trim() : '';
  };
  return {
    intent: text('intent'),
    fullName: text('fullName'),
    email: text('email'),
    phone: text('phone'),
    company: text('company'),
    service: text('service'),
    budget: text('budget'),
    timeline: text('timeline'),
    product: text('product'),
    teamSize: text('teamSize'),
    partnershipType: text('partnershipType'),
    website: text('website'),
    message: text('message'),
    consent: text('consent') === 'yes',
  };
}

function optionalChoice(
  errors: LeadFieldErrors,
  field: LeadField,
  value: string,
  options: readonly string[],
) {
  if (value && !options.includes(value)) errors[field] = 'invalid';
}

function requiredChoice(
  errors: LeadFieldErrors,
  field: LeadField,
  value: string,
  options: readonly string[],
) {
  if (!value) errors[field] = 'required';
  else if (!options.includes(value)) errors[field] = 'invalid';
}

/** Validates common fields plus the fields of the chosen intent only. */
export function validateLead(input: LeadInput, options: LeadOptions): LeadFieldErrors {
  const errors: LeadFieldErrors = {};
  if (!isLeadIntent(input.intent)) return errors;
  const visible = new Set(fieldsForIntent(input.intent));

  if (!input.fullName) errors.fullName = 'required';
  else if (input.fullName.length > LEAD_LIMITS.fullName) errors.fullName = 'tooLong';

  if (!input.email) errors.email = 'required';
  else if (input.email.length > LEAD_LIMITS.email || !EMAIL.test(input.email))
    errors.email = 'invalid';

  if (input.phone && (input.phone.length > LEAD_LIMITS.phone || !PHONE.test(input.phone))) {
    errors.phone = 'invalid';
  }

  if (visible.has('company')) {
    if (!input.company && input.intent === 'partnership') errors.company = 'required';
    else if (input.company.length > LEAD_LIMITS.company) errors.company = 'tooLong';
  }

  if (visible.has('service')) {
    requiredChoice(errors, 'service', input.service, [...options.serviceSlugs, NOT_SURE_SERVICE]);
  }
  if (visible.has('budget')) optionalChoice(errors, 'budget', input.budget, BUDGET_OPTIONS);
  if (visible.has('timeline')) optionalChoice(errors, 'timeline', input.timeline, TIMELINE_OPTIONS);
  if (visible.has('product'))
    requiredChoice(errors, 'product', input.product, options.productSlugs);
  if (visible.has('teamSize'))
    optionalChoice(errors, 'teamSize', input.teamSize, TEAM_SIZE_OPTIONS);
  if (visible.has('partnershipType')) {
    requiredChoice(errors, 'partnershipType', input.partnershipType, PARTNERSHIP_OPTIONS);
  }
  if (visible.has('website') && input.website) {
    if (input.website.length > LEAD_LIMITS.website) errors.website = 'tooLong';
    else if (!isHttpUrl(input.website)) errors.website = 'invalid';
  }

  if (!input.message) errors.message = 'required';
  else if (input.message.length < MESSAGE_MIN) errors.message = 'tooShort';
  else if (input.message.length > LEAD_LIMITS.message) errors.message = 'tooLong';

  if (!input.consent) errors.consent = 'required';

  return errors;
}

export function hasLeadErrors(errors: LeadFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
