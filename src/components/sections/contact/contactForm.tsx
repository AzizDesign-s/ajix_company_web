'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { TurnstileWidget, type BotCheckState } from '@/components/shared/turnstileWidget';
import { PrivacyNote } from '@/components/shared/privacyNote';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, describedBy } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, type SelectOption } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { turnstileSiteKey } from '@/config/botCheck';
import { addLeadSource, trackEvent } from '@/lib/analytics/runtime';
import {
  BUDGET_OPTIONS,
  LEAD_FIELD_ORDER,
  LEAD_INTENTS,
  LEAD_LIMITS,
  NOT_SURE_SERVICE,
  PARTNERSHIP_OPTIONS,
  TEAM_SIZE_OPTIONS,
  TIMELINE_OPTIONS,
  fieldsForIntent,
  hasLeadErrors,
  readLeadInput,
  validateLead,
  type LeadErrorCode,
  type LeadField,
  type LeadFieldErrorCode,
  type LeadFieldErrors,
  type LeadIntent,
  type LeadResponse,
} from '@/lib/contact/leadRules';

const API = '/api/contact';

type FormError = LeadErrorCode | 'network' | 'botPending';
type ErrorKey =
  | 'required'
  | 'emailInvalid'
  | 'phoneInvalid'
  | 'urlInvalid'
  | 'invalid'
  | 'tooLong'
  | 'tooShort'
  | 'consent';

function errorKey(field: LeadField, code: LeadFieldErrorCode): ErrorKey {
  if (field === 'consent') return 'consent';
  if (code === 'invalid') {
    if (field === 'email') return 'emailInvalid';
    if (field === 'phone') return 'phoneInvalid';
    if (field === 'website') return 'urlInvalid';
    return 'invalid';
  }
  return code;
}

const idFor = (field: LeadField) => `contact-${field}`;

interface ContactFormProps {
  initialIntent: LeadIntent;
  initialService?: string;
  initialProduct?: string;
  serviceOptions: readonly SelectOption[];
  productOptions: readonly SelectOption[];
}

// Contact form (Sprints 33, 36). The chosen intent decides which fields show;
// validation runs here and again on the server; Turnstile (when configured)
// protects against bots. One idempotency key per form session.
export function ContactForm({
  initialIntent,
  initialService,
  initialProduct,
  serviceOptions,
  productOptions,
}: ContactFormProps) {
  const t = useTranslations('ContactForm');
  const locale = useLocale();
  const idempotencyKey = useRef<string | null>(null);
  const [intent, setIntent] = useState<LeadIntent>(initialIntent);
  const [fieldErrors, setFieldErrors] = useState<LeadFieldErrors>({});
  const [formError, setFormError] = useState<FormError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [botState, setBotState] = useState<BotCheckState>('loading');
  const [botReset, setBotReset] = useState(0);
  const visible = new Set<LeadField>(fieldsForIntent(intent));

  function focusFirst(errors: LeadFieldErrors) {
    const first = LEAD_FIELD_ORDER.find((field) => errors[field]);
    if (first) document.getElementById(idFor(first))?.focus();
  }

  function errorFor(field: LeadField): string | undefined {
    const code = fieldErrors[field];
    return code ? t(`errors.${errorKey(field, code)}`) : undefined;
  }

  function control(field: LeadField, hasHint = false) {
    const invalid = Boolean(fieldErrors[field]);
    return {
      id: idFor(field),
      name: field,
      'aria-invalid': invalid || undefined,
      'aria-describedby': describedBy(idFor(field), hasHint, invalid),
    };
  }

  function chooseIntent(next: LeadIntent) {
    setIntent(next);
    setFieldErrors({});
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const data = new FormData(event.currentTarget);
    const input = readLeadInput(data);
    const clientErrors = validateLead(input, {
      serviceSlugs: serviceOptions.map((option) => option.value),
      productSlugs: productOptions.map((option) => option.value),
    });
    if (hasLeadErrors(clientErrors)) {
      setFieldErrors(clientErrors);
      setFormError('invalid');
      trackEvent('form_error', { form: 'contact', reason: 'invalid' });
      focusFirst(clientErrors);
      return;
    }
    if (turnstileSiteKey && botState === 'loading') {
      setFormError('botPending');
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    idempotencyKey.current ??= crypto.randomUUID();
    data.set('idempotencyKey', idempotencyKey.current);
    data.set('locale', locale);
    addLeadSource(data);
    trackEvent('form_attempt', { form: 'contact' });

    let response: Response;
    try {
      response = await fetch(API, { method: 'POST', body: data });
    } catch {
      setFormError('network');
      trackEvent('form_error', { form: 'contact', reason: 'network' });
      setSubmitting(false);
      setBotReset((count) => count + 1);
      return;
    }

    let body: LeadResponse;
    try {
      body = (await response.json()) as LeadResponse;
    } catch {
      body = { ok: false, error: 'server' };
    }
    setSubmitting(false);

    if (body.ok) {
      // The server has stored the enquiry: this is the real conversion.
      trackEvent('generate_lead', {
        event_id: crypto.randomUUID(),
        enquiry_type: intent,
        service: input.service || undefined,
        product: input.product || undefined,
        site_language: locale,
      });
      setReference(body.reference);
      return;
    }
    setFormError(body.error);
    trackEvent('form_error', { form: 'contact', reason: body.error });
    setBotReset((count) => count + 1);
    if (body.fields) {
      setFieldErrors(body.fields);
      focusFirst(body.fields);
    }
  }

  if (reference) {
    return (
      <div
        data-clarity-mask="true"
        className="border-border bg-card flex flex-col gap-4 rounded-2xl border p-8"
      >
        <h2
          id="contact-form-title"
          ref={(node) => {
            node?.focus();
          }}
          tabIndex={-1}
          className="font-heading text-foreground text-2xl font-semibold focus:outline-none"
        >
          {t('successTitle')}
        </h2>
        <p className="text-foreground font-semibold">{t('successReference', { reference })}</p>
        <p className="text-muted text-sm">{t('successNext')}</p>
      </div>
    );
  }

  return (
    <div
      data-clarity-mask="true"
      className="border-border bg-card flex flex-col gap-6 rounded-2xl border p-6 md:p-8"
    >
      <div className="flex flex-col gap-2">
        <h2 id="contact-form-title" className="font-heading text-foreground text-2xl font-semibold">
          {t('title')}
        </h2>
        <p className="text-muted text-sm">{t('intro')}</p>
      </div>

      {formError && <Alert tone="error">{t(`formErrors.${formError}`)}</Alert>}

      <form noValidate onSubmit={handleSubmit} className="relative grid gap-6 md:grid-cols-2">
        <fieldset className="md:col-span-2">
          <legend className="text-foreground text-sm font-medium">{t('intentLegend')}</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {LEAD_INTENTS.map((option) => (
              <label
                key={option}
                className="border-border bg-background has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:ring-ring flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-2"
              >
                <input
                  type="radio"
                  name="intent"
                  value={option}
                  checked={intent === option}
                  onChange={() => chooseIntent(option)}
                  className="accent-primary mt-0.5 h-5 w-5 shrink-0 cursor-pointer focus-visible:outline-none"
                />
                <span>
                  <span className="text-foreground block text-sm font-semibold">
                    {t(`intents.${option}.title`)}
                  </span>
                  <span className="text-muted mt-1 block text-xs">
                    {t(`intents.${option}.description`)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field id={idFor('fullName')} label={t('fullName')} required error={errorFor('fullName')}>
          <Input {...control('fullName')} autoComplete="name" maxLength={LEAD_LIMITS.fullName} />
        </Field>

        <Field id={idFor('email')} label={t('email')} required error={errorFor('email')}>
          <Input
            {...control('email')}
            type="email"
            autoComplete="email"
            maxLength={LEAD_LIMITS.email}
          />
        </Field>

        <Field
          id={idFor('phone')}
          label={t('phone')}
          hint={t('phoneHint')}
          error={errorFor('phone')}
        >
          <Input
            {...control('phone', true)}
            type="tel"
            autoComplete="tel"
            dir="ltr"
            maxLength={LEAD_LIMITS.phone}
          />
        </Field>

        <Field
          id={idFor('company')}
          label={t('company')}
          required={intent === 'partnership'}
          error={errorFor('company')}
        >
          <Input
            {...control('company')}
            autoComplete="organization"
            maxLength={LEAD_LIMITS.company}
          />
        </Field>

        {visible.has('service') && (
          <Field id={idFor('service')} label={t('service')} required error={errorFor('service')}>
            <Select
              {...control('service')}
              defaultValue={initialService ?? ''}
              placeholder={t('servicePlaceholder')}
              options={[...serviceOptions, { value: NOT_SURE_SERVICE, label: t('serviceNotSure') }]}
            />
          </Field>
        )}

        {visible.has('budget') && (
          <Field id={idFor('budget')} label={t('budget')} error={errorFor('budget')}>
            <Select
              {...control('budget')}
              defaultValue=""
              options={[
                { value: '', label: t('budgetPlaceholder') },
                ...BUDGET_OPTIONS.map((option) => ({
                  value: option,
                  label: t(`budgetOptions.${option}`),
                })),
              ]}
            />
          </Field>
        )}

        {visible.has('timeline') && (
          <Field id={idFor('timeline')} label={t('timeline')} error={errorFor('timeline')}>
            <Select
              {...control('timeline')}
              defaultValue=""
              options={[
                { value: '', label: t('timelinePlaceholder') },
                ...TIMELINE_OPTIONS.map((option) => ({
                  value: option,
                  label: t(`timelineOptions.${option}`),
                })),
              ]}
            />
          </Field>
        )}

        {visible.has('product') && (
          <Field id={idFor('product')} label={t('product')} required error={errorFor('product')}>
            <Select
              {...control('product')}
              defaultValue={initialProduct ?? ''}
              placeholder={t('productPlaceholder')}
              options={productOptions}
            />
          </Field>
        )}

        {visible.has('teamSize') && (
          <Field id={idFor('teamSize')} label={t('teamSize')} error={errorFor('teamSize')}>
            <Select
              {...control('teamSize')}
              defaultValue=""
              options={[
                { value: '', label: t('teamSizePlaceholder') },
                ...TEAM_SIZE_OPTIONS.map((option) => ({
                  value: option,
                  label: t(`teamSizeOptions.${option}`),
                })),
              ]}
            />
          </Field>
        )}

        {visible.has('partnershipType') && (
          <Field
            id={idFor('partnershipType')}
            label={t('partnershipType')}
            required
            error={errorFor('partnershipType')}
          >
            <Select
              {...control('partnershipType')}
              defaultValue=""
              placeholder={t('partnershipPlaceholder')}
              options={PARTNERSHIP_OPTIONS.map((option) => ({
                value: option,
                label: t(`partnershipOptions.${option}`),
              }))}
            />
          </Field>
        )}

        {visible.has('website') && (
          <Field id={idFor('website')} label={t('website')} error={errorFor('website')}>
            <Input
              {...control('website')}
              type="url"
              autoComplete="url"
              dir="ltr"
              placeholder="https://"
              maxLength={LEAD_LIMITS.website}
            />
          </Field>
        )}

        <Field
          id={idFor('message')}
          label={t('message')}
          hint={t('messageHint')}
          required
          error={errorFor('message')}
          className="md:col-span-2"
        >
          <Textarea {...control('message', true)} maxLength={LEAD_LIMITS.message} />
        </Field>

        <Checkbox
          id={idFor('consent')}
          name="consent"
          value="yes"
          label={t('consent')}
          error={errorFor('consent')}
          className="md:col-span-2"
        />
        <PrivacyNote className="-mt-3 md:col-span-2" />

        {/* Spam trap: hidden from people and assistive technology. */}
        <div
          aria-hidden="true"
          className="absolute -start-[9999px] top-0 h-px w-px overflow-hidden"
        >
          <label htmlFor="contact-faxNumber">Fax number</label>
          <input
            id="contact-faxNumber"
            name="faxNumber"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {turnstileSiteKey && (
          <div className="md:col-span-2">
            <TurnstileWidget
              siteKey={turnstileSiteKey}
              action="contact"
              language={locale}
              onStateChange={setBotState}
              resetSignal={botReset}
            />
          </div>
        )}

        <div className="md:col-span-2">
          <Button
            type="submit"
            variant="gradient"
            size="lg"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? t('submitting') : t('submit')}
          </Button>
        </div>
      </form>
    </div>
  );
}
