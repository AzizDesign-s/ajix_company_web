import 'server-only';
import { createHash } from 'node:crypto';
import { after } from 'next/server';
import {
  LEAD_CONSENT_VERSION,
  fieldsForIntent,
  hasLeadErrors,
  isLeadIntent,
  readLeadInput,
  validateLead,
  type LeadErrorCode,
  type LeadField,
  type LeadFieldErrors,
  type LeadResponse,
} from '@/lib/contact/leadRules';
import { getProductSlugs } from '@/lib/content/products';
import { getServiceSlugs } from '@/lib/content/services';
import { isRateLimited } from '@/lib/server/applications/rateLimit';
import { leadEmails } from '@/lib/server/email/templates';
import { getLeadStore, type StoredLead } from '@/lib/server/leads/store';
import { deliverPending, queueEmails } from '@/lib/server/outbox/outbox';
import { verifyBotCheck } from '@/lib/server/security/botCheck';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BODY_BYTES = 32 * 1024;

export interface LeadSubmitResult {
  status: number;
  body: LeadResponse;
}

function fail(status: number, error: LeadErrorCode, fields?: LeadFieldErrors): LeadSubmitResult {
  return { status, body: fields ? { ok: false, error, fields } : { ok: false, error } };
}

function clientAddress(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || 'local';
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

// Validates and stores a contact enquiry, queues its emails, and sends them
// after the response. Never logs personal data.
export async function submitLead(request: Request): Promise<LeadSubmitResult> {
  if (!isSameOrigin(request)) return fail(403, 'forbidden');
  if (Number(request.headers.get('content-length') ?? '0') > MAX_BODY_BYTES) {
    return fail(413, 'tooLarge');
  }
  const address = clientAddress(request);
  if (await isRateLimited('lead', address)) return fail(429, 'rateLimited');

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
  if (value('faxNumber') !== '') return fail(400, 'invalid');

  const idempotencyKey = value('idempotencyKey');
  if (!UUID.test(idempotencyKey)) return fail(400, 'invalid');

  if (!(await verifyBotCheck(value('cf-turnstile-response'), address, 'contact'))) {
    return fail(403, 'botCheck');
  }

  const input = readLeadInput(form);
  if (!isLeadIntent(input.intent)) return fail(400, 'invalid');
  const intent = input.intent;

  const fields = validateLead(input, {
    serviceSlugs: getServiceSlugs(),
    productSlugs: getProductSlugs(),
  });
  if (hasLeadErrors(fields)) return fail(422, 'invalid', fields);

  // Keep only the fields that belong to the chosen intent.
  const visible = new Set<LeadField>(fieldsForIntent(intent));
  const pick = (field: LeadField, fieldValue: string) =>
    visible.has(field) && fieldValue !== '' ? fieldValue : undefined;

  const id = createHash('sha256').update(`lead:${idempotencyKey}`).digest('hex').slice(0, 32);
  const reference = `ENQ-${id.slice(0, 8).toUpperCase()}`;
  const now = new Date().toISOString();

  const record: StoredLead = {
    id,
    reference,
    intent,
    locale: value('locale') === 'ar' ? 'ar' : 'en',
    status: 'new',
    createdAt: now,
    contact: {
      fullName: input.fullName,
      email: input.email,
      phone: input.phone || undefined,
      company: pick('company', input.company),
    },
    details: {
      service: pick('service', input.service),
      budget: pick('budget', input.budget),
      timeline: pick('timeline', input.timeline),
      product: pick('product', input.product),
      teamSize: pick('teamSize', input.teamSize),
      partnershipType: pick('partnershipType', input.partnershipType),
      website: pick('website', input.website),
    },
    message: input.message,
    consent: { given: true, version: LEAD_CONSENT_VERSION, at: now },
  };

  // 1) Store first. Without a stored record there is no success.
  try {
    await getLeadStore().save(record);
  } catch {
    console.error('[contact] enquiry storage failed');
    return fail(500, 'server');
  }

  // 2) Queue emails (idempotent ids, so retries never duplicate them).
  try {
    await queueEmails('lead', id, await leadEmails(record));
  } catch {
    console.error('[contact] email queue failed');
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
