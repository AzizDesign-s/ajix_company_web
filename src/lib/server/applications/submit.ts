import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { after } from 'next/server';
import {
  CONSENT_VERSION,
  RESUME_MAX_BYTES,
  hasErrors,
  readApplicationInput,
  validateApplication,
  type ApplicationErrorCode,
  type ApplicationResponse,
  type FieldErrors,
} from '@/lib/careers/applicationRules';
import { getJobBySlug } from '@/lib/content/jobs';
import { isRateLimited } from '@/lib/server/applications/rateLimit';
import {
  applicationDeleteAfter,
  getApplicationStore,
  type StoredApplication,
} from '@/lib/server/applications/store';
import { applicationEmails } from '@/lib/server/email/templates';
import { deliverPending, queueEmails } from '@/lib/server/outbox/outbox';
import { verifyBotCheck } from '@/lib/server/security/botCheck';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BODY_BYTES = RESUME_MAX_BYTES + 64 * 1024;
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d]; // "%PDF-"

export interface SubmitResult {
  status: number;
  body: ApplicationResponse;
}

function fail(status: number, error: ApplicationErrorCode, fields?: FieldErrors): SubmitResult {
  return { status, body: fields ? { ok: false, error, fields } : { ok: false, error } };
}

function clientAddress(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || 'local';
}

// Browsers always send Origin on cross-site POSTs; reject other origins.
function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

function hasPdfSignature(bytes: Uint8Array): boolean {
  return PDF_SIGNATURE.every((byte, index) => bytes[index] === byte);
}

const optional = (value: string) => (value === '' ? undefined : value);

// Validates and stores a job application, queues its emails, and sends them
// after the response. Never logs personal data.
export async function submitApplication(request: Request): Promise<SubmitResult> {
  if (!isSameOrigin(request)) return fail(403, 'forbidden');
  if (Number(request.headers.get('content-length') ?? '0') > MAX_BODY_BYTES) {
    return fail(413, 'tooLarge');
  }
  const address = clientAddress(request);
  if (await isRateLimited('application', address)) return fail(429, 'rateLimited');

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, 'invalid');
  }
  const value = (name: string) => {
    const entry = form.get(name);
    return typeof entry === 'string' ? entry.trim() : '';
  };

  // Hidden spam-trap field: people never fill it in.
  if (value('website') !== '') return fail(400, 'invalid');

  const idempotencyKey = value('idempotencyKey');
  if (!UUID.test(idempotencyKey)) return fail(400, 'invalid');

  if (!(await verifyBotCheck(value('cf-turnstile-response'), address, 'application'))) {
    return fail(403, 'botCheck');
  }

  const job = getJobBySlug(value('jobSlug'), 'en');
  if (!job) return fail(400, 'invalid');
  if (!job.isOpen) return fail(409, 'closed');

  const input = readApplicationInput(form);
  const fields = validateApplication(input);
  const entry = form.get('resume');
  const file = entry instanceof File && entry.size > 0 ? entry : null;
  if (hasErrors(fields) || !file) return fail(422, 'invalid', fields);

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength > RESUME_MAX_BYTES) return fail(422, 'invalid', { resume: 'fileSize' });
  if (!hasPdfSignature(bytes)) return fail(422, 'invalid', { resume: 'fileType' });

  // Same key → same id → same reference, so retries never duplicate.
  const id = createHash('sha256').update(idempotencyKey).digest('hex').slice(0, 32);
  const reference = `APP-${id.slice(0, 8).toUpperCase()}`;
  const now = new Date();
  const locale = value('locale') === 'ar' ? 'ar' : 'en';

  const record: StoredApplication = {
    id,
    reference,
    test: job.isSample,
    jobSlug: job.slug,
    jobTitle: getJobBySlug(job.slug, locale)?.title ?? job.title,
    locale,
    status: 'received',
    createdAt: now.toISOString(),
    deleteAfter: applicationDeleteAfter(now).toISOString(),
    applicant: {
      fullName: input.fullName,
      email: input.email,
      phone: optional(input.phone),
      profileUrl: optional(input.profileUrl),
      experience: input.experience,
      location: input.location,
      noticePeriod: input.noticePeriod,
      coverNote: optional(input.coverNote),
    },
    consent: { given: true, version: CONSENT_VERSION, at: now.toISOString() },
    resume: {
      objectKey: `resume-${randomBytes(16).toString('hex')}.pdf`,
      sizeBytes: bytes.byteLength,
      contentType: 'application/pdf',
    },
  };

  // 1) Store first. Without a stored record there is no success.
  try {
    await getApplicationStore().save(record, bytes);
  } catch {
    console.error('[careers] application storage failed');
    return fail(500, 'server');
  }

  // 2) Queue emails (idempotent ids, so retries never duplicate them).
  try {
    await queueEmails('application', id, await applicationEmails(record));
  } catch {
    console.error('[careers] email queue failed');
  }

  // 3) Send after the response; failures stay pending for the retry endpoint.
  after(async () => {
    try {
      await deliverPending({ recordId: id });
    } catch {
      console.error('[outbox] delivery failed');
    }
  });

  return { status: 200, body: { ok: true, reference } };
}
