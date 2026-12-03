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
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { turnstileSiteKey } from '@/config/botCheck';
import { trackEvent } from '@/lib/analytics/runtime';
import {
  EXPERIENCE_OPTIONS,
  FIELD_ORDER,
  LIMITS,
  NOTICE_OPTIONS,
  hasErrors,
  readApplicationInput,
  validateApplication,
  type ApplicationErrorCode,
  type ApplicationField,
  type ApplicationResponse,
  type FieldErrorCode,
  type FieldErrors,
} from '@/lib/careers/applicationRules';

const API = '/api/careers/applications';

type FormError = ApplicationErrorCode | 'network' | 'botPending';
type ErrorKey =
  | 'required'
  | 'emailInvalid'
  | 'phoneInvalid'
  | 'urlInvalid'
  | 'invalid'
  | 'tooLong'
  | 'fileType'
  | 'fileSize'
  | 'consent';

function errorKey(field: ApplicationField, code: FieldErrorCode): ErrorKey {
  if (field === 'consent') return 'consent';
  if (code === 'invalid') {
    if (field === 'email') return 'emailInvalid';
    if (field === 'phone') return 'phoneInvalid';
    if (field === 'profileUrl') return 'urlInvalid';
    return 'invalid';
  }
  return code;
}

const idFor = (field: ApplicationField) => `application-${field}`;

interface ApplicationFormProps {
  jobSlug: string;
  jobTitle: string;
  /** Sample vacancy: the form works in clearly labelled test mode. */
  isSample: boolean;
}

// Job application form (Sprints 30, 36). Validates in the browser and again on
// the server; Turnstile (when configured) protects against bots. One
// idempotency key per form session makes retries safe.
export function ApplicationForm({ jobSlug, jobTitle, isSample }: ApplicationFormProps) {
  const t = useTranslations('ApplicationForm');
  const locale = useLocale();
  const idempotencyKey = useRef<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<FormError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [botState, setBotState] = useState<BotCheckState>('loading');
  const [botReset, setBotReset] = useState(0);

  // Test applications to sample vacancies are never counted.
  function trackError(reason: string) {
    if (!isSample) trackEvent('form_error', { form: 'application', reason });
  }

  function focusFirst(errors: FieldErrors) {
    const first = FIELD_ORDER.find((field) => errors[field]);
    if (first) document.getElementById(idFor(first))?.focus();
  }

  function errorFor(field: ApplicationField): string | undefined {
    const code = fieldErrors[field];
    return code ? t(`errors.${errorKey(field, code)}`) : undefined;
  }

  function control(field: ApplicationField, hasHint = false) {
    const invalid = Boolean(fieldErrors[field]);
    return {
      id: idFor(field),
      name: field,
      'aria-invalid': invalid || undefined,
      'aria-describedby': describedBy(idFor(field), hasHint, invalid),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const data = new FormData(event.currentTarget);
    const clientErrors = validateApplication(readApplicationInput(data));
    if (hasErrors(clientErrors)) {
      setFieldErrors(clientErrors);
      setFormError('invalid');
      trackError('invalid');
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
    data.set('jobSlug', jobSlug);
    data.set('locale', locale);
    if (!isSample) trackEvent('form_attempt', { form: 'application' });

    let response: Response;
    try {
      response = await fetch(API, { method: 'POST', body: data });
    } catch {
      setFormError('network');
      trackError('network');
      setSubmitting(false);
      setBotReset((count) => count + 1);
      return;
    }

    let body: ApplicationResponse;
    try {
      body = (await response.json()) as ApplicationResponse;
    } catch {
      body = { ok: false, error: 'server' };
    }
    setSubmitting(false);

    if (body.ok) {
      if (!isSample) {
        trackEvent('job_application', {
          event_id: crypto.randomUUID(),
          job: jobSlug,
          site_language: locale,
        });
      }
      setReference(body.reference);
      return;
    }
    setFormError(body.error);
    trackError(body.error);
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
          id="job-apply-title"
          ref={(node) => {
            node?.focus();
          }}
          tabIndex={-1}
          className="font-heading text-foreground text-2xl font-semibold focus:outline-none"
        >
          {t('successTitle')}
        </h2>
        <p className="text-foreground/80 leading-relaxed">
          {t('successText', { title: jobTitle })}
        </p>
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
        <h2 id="job-apply-title" className="font-heading text-foreground text-2xl font-semibold">
          {t('title')}
        </h2>
        <p className="text-muted text-sm">{t('intro')}</p>
      </div>

      {isSample && (
        <Alert>
          <p className="font-semibold">{t('testTitle')}</p>
          <p className="text-muted mt-1">{t('testText')}</p>
        </Alert>
      )}

      {formError && <Alert tone="error">{t(`formErrors.${formError}`)}</Alert>}

      <form noValidate onSubmit={handleSubmit} className="relative grid gap-6 md:grid-cols-2">
        <Field id={idFor('fullName')} label={t('fullName')} required error={errorFor('fullName')}>
          <Input {...control('fullName')} autoComplete="name" maxLength={LIMITS.fullName} />
        </Field>

        <Field id={idFor('email')} label={t('email')} required error={errorFor('email')}>
          <Input {...control('email')} type="email" autoComplete="email" maxLength={LIMITS.email} />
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
            maxLength={LIMITS.phone}
          />
        </Field>

        <Field id={idFor('profileUrl')} label={t('profileUrl')} error={errorFor('profileUrl')}>
          <Input
            {...control('profileUrl')}
            type="url"
            autoComplete="url"
            dir="ltr"
            placeholder="https://"
            maxLength={LIMITS.profileUrl}
          />
        </Field>

        <Field
          id={idFor('experience')}
          label={t('experience')}
          required
          error={errorFor('experience')}
        >
          <Select
            {...control('experience')}
            defaultValue=""
            placeholder={t('experiencePlaceholder')}
            options={EXPERIENCE_OPTIONS.map((option) => ({
              value: option,
              label: t(`experienceOptions.${option}`),
            }))}
          />
        </Field>

        <Field
          id={idFor('location')}
          label={t('location')}
          hint={t('locationHint')}
          required
          error={errorFor('location')}
        >
          <Input {...control('location', true)} maxLength={LIMITS.location} />
        </Field>

        <Field
          id={idFor('noticePeriod')}
          label={t('noticePeriod')}
          required
          error={errorFor('noticePeriod')}
        >
          <Select
            {...control('noticePeriod')}
            defaultValue=""
            placeholder={t('noticePlaceholder')}
            options={NOTICE_OPTIONS.map((option) => ({
              value: option,
              label: t(`noticeOptions.${option}`),
            }))}
          />
        </Field>

        <Field
          id={idFor('resume')}
          label={t('resume')}
          hint={t('resumeHint')}
          required
          error={errorFor('resume')}
        >
          <Input
            {...control('resume', true)}
            type="file"
            accept=".pdf,application/pdf"
            className="file:bg-primary file:text-on-accent cursor-pointer file:me-4 file:cursor-pointer file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-sm file:font-medium"
          />
        </Field>

        <Field
          id={idFor('coverNote')}
          label={t('coverNote')}
          hint={t('coverNoteHint')}
          error={errorFor('coverNote')}
          className="md:col-span-2"
        >
          <Textarea {...control('coverNote', true)} maxLength={LIMITS.coverNote} />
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
          <label htmlFor="application-website">Website</label>
          <input
            id="application-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {turnstileSiteKey && (
          <div className="md:col-span-2">
            <TurnstileWidget
              siteKey={turnstileSiteKey}
              action="application"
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
