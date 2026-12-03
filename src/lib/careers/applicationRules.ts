// Shared (browser + server) rules for job applications (Sprint 30).
// Pure code only: no secrets and no Node APIs, so the form and the API use
// exactly the same validation.

// Vercel normally refuses uploads above 4.5 MB (Sprint 44).
export const RESUME_MAX_BYTES = 4 * 1024 * 1024;
/** Owner decision (Sprint 30), pending legal review. */
export const RETENTION_MONTHS = 6;
/** Bump when the consent wording changes. */
export const CONSENT_VERSION = 'careers-application-2026-11-29';

export const EXPERIENCE_OPTIONS = [
  'lessThanOne',
  'oneToThree',
  'threeToFive',
  'fiveToTen',
  'tenPlus',
] as const;

export const NOTICE_OPTIONS = [
  'immediate',
  'twoWeeks',
  'oneMonth',
  'twoMonths',
  'threeMonthsPlus',
] as const;

export const LIMITS = {
  fullName: 100,
  email: 254,
  phone: 30,
  profileUrl: 300,
  location: 100,
  coverNote: 2000,
} as const;

export type ApplicationField =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'profileUrl'
  | 'experience'
  | 'location'
  | 'noticePeriod'
  | 'coverNote'
  | 'resume'
  | 'consent';

/** Display order, used to focus the first invalid field. */
export const FIELD_ORDER: readonly ApplicationField[] = [
  'fullName',
  'email',
  'phone',
  'profileUrl',
  'experience',
  'location',
  'noticePeriod',
  'coverNote',
  'resume',
  'consent',
];

export type FieldErrorCode = 'required' | 'invalid' | 'tooLong' | 'fileType' | 'fileSize';
export type FieldErrors = Partial<Record<ApplicationField, FieldErrorCode>>;

export interface ResumeMeta {
  name: string;
  size: number;
  type: string;
}

export interface ApplicationInput {
  fullName: string;
  email: string;
  phone: string;
  profileUrl: string;
  experience: string;
  location: string;
  noticePeriod: string;
  coverNote: string;
  consent: boolean;
  resume: ResumeMeta | null;
}

export type ApplicationErrorCode =
  'invalid' | 'closed' | 'rateLimited' | 'tooLarge' | 'forbidden' | 'botCheck' | 'server';

export type ApplicationResponse =
  | { ok: true; reference: string }
  | { ok: false; error: ApplicationErrorCode; fields?: FieldErrors };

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

function isOneOf(options: readonly string[], value: string): boolean {
  return options.includes(value);
}

function isPdfFile(resume: ResumeMeta): boolean {
  return /\.pdf$/i.test(resume.name) && (resume.type === '' || resume.type === 'application/pdf');
}

/** Reads the form fields from FormData (same field names in form and API). */
export function readApplicationInput(data: FormData): ApplicationInput {
  const text = (name: string) => {
    const entry = data.get(name);
    return typeof entry === 'string' ? entry.trim() : '';
  };
  const file = data.get('resume');
  const resume =
    file instanceof File && file.size > 0
      ? { name: file.name, size: file.size, type: file.type }
      : null;

  return {
    fullName: text('fullName'),
    email: text('email'),
    phone: text('phone'),
    profileUrl: text('profileUrl'),
    experience: text('experience'),
    location: text('location'),
    noticePeriod: text('noticePeriod'),
    coverNote: text('coverNote'),
    consent: text('consent') === 'yes',
    resume,
  };
}

export function validateApplication(input: ApplicationInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!input.fullName) errors.fullName = 'required';
  else if (input.fullName.length > LIMITS.fullName) errors.fullName = 'tooLong';

  if (!input.email) errors.email = 'required';
  else if (input.email.length > LIMITS.email || !EMAIL.test(input.email)) errors.email = 'invalid';

  if (input.phone && (input.phone.length > LIMITS.phone || !PHONE.test(input.phone))) {
    errors.phone = 'invalid';
  }

  if (input.profileUrl) {
    if (input.profileUrl.length > LIMITS.profileUrl) errors.profileUrl = 'tooLong';
    else if (!isHttpUrl(input.profileUrl)) errors.profileUrl = 'invalid';
  }

  if (!input.experience) errors.experience = 'required';
  else if (!isOneOf(EXPERIENCE_OPTIONS, input.experience)) errors.experience = 'invalid';

  if (!input.location) errors.location = 'required';
  else if (input.location.length > LIMITS.location) errors.location = 'tooLong';

  if (!input.noticePeriod) errors.noticePeriod = 'required';
  else if (!isOneOf(NOTICE_OPTIONS, input.noticePeriod)) errors.noticePeriod = 'invalid';

  if (input.coverNote.length > LIMITS.coverNote) errors.coverNote = 'tooLong';

  if (!input.resume) errors.resume = 'required';
  else if (!isPdfFile(input.resume)) errors.resume = 'fileType';
  else if (input.resume.size > RESUME_MAX_BYTES) errors.resume = 'fileSize';

  if (!input.consent) errors.consent = 'required';

  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
