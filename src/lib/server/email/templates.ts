import 'server-only';
import { getTranslations } from 'next-intl/server';
import { TIME_ZONE } from '@/i18n/formats';
import type { Locale } from '@/i18n/routing';
import type { EXPERIENCE_OPTIONS, NOTICE_OPTIONS } from '@/lib/careers/applicationRules';
import {
  NOT_SURE_SERVICE,
  type BUDGET_OPTIONS,
  type PARTNERSHIP_OPTIONS,
  type TEAM_SIZE_OPTIONS,
  type TIMELINE_OPTIONS,
} from '@/lib/contact/leadRules';
import { getProductBySlug } from '@/lib/content/products';
import { getServiceBySlug } from '@/lib/content/services';
import type { StoredApplication } from '@/lib/server/applications/store';
import { escapeHtml } from '@/lib/server/email/escape';
import type { EmailMessage } from '@/lib/server/email/resend';
import { getTeamRecipient } from '@/lib/server/integrations';
import type { StoredLead } from '@/lib/server/leads/store';
import type { QueuedEmail } from '@/lib/server/outbox/outbox';

type Budget = (typeof BUDGET_OPTIONS)[number];
type Timeline = (typeof TIMELINE_OPTIONS)[number];
type TeamSize = (typeof TEAM_SIZE_OPTIONS)[number];
type Partnership = (typeof PARTNERSHIP_OPTIONS)[number];
type Experience = (typeof EXPERIENCE_OPTIONS)[number];
type Notice = (typeof NOTICE_OPTIONS)[number];

type Row = [label: string, value: string | undefined];

interface EmailContent {
  locale: Locale;
  heading: string;
  paragraphs: string[];
  rows: Row[];
  footer: string;
}

function filledRows(rows: Row[]): [string, string][] {
  return rows.filter((row): row is [string, string] => typeof row[1] === 'string' && row[1] !== '');
}

function renderHtml(content: EmailContent): string {
  const dir = content.locale === 'ar' ? 'rtl' : 'ltr';
  const align = dir === 'rtl' ? 'right' : 'left';
  const rows = filledRows(content.rows);
  const table = rows.length
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:16px 0">${rows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:8px 12px;border:1px solid #e2e8f0;background:#f8fafc;font-weight:600;width:35%;vertical-align:top">${escapeHtml(label)}</td><td style="padding:8px 12px;border:1px solid #e2e8f0;white-space:pre-wrap;vertical-align:top">${escapeHtml(value)}</td></tr>`,
        )
        .join('')}</table>`
    : '';
  const paragraphs = content.paragraphs
    .map((text) => `<p style="margin:0 0 12px;line-height:1.6">${escapeHtml(text)}</p>`)
    .join('');

  return `<!doctype html><html lang="${content.locale}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(content.heading)}</title></head><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a"><div dir="${dir}" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;text-align:${align}"><p style="margin:0 0 8px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#1d4ed8">AjiX Technologies</p><h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${escapeHtml(content.heading)}</h1>${paragraphs}${table}<p style="margin:24px 0 0;font-size:12px;color:#64748b">${escapeHtml(content.footer)}</p></div></body></html>`;
}

function renderText(content: EmailContent): string {
  return [
    content.heading,
    '',
    ...content.paragraphs,
    '',
    ...filledRows(content.rows).map(([label, value]) => `${label}: ${value}`),
    '',
    content.footer,
  ].join('\n');
}

function build(
  content: EmailContent,
  meta: Pick<EmailMessage, 'to' | 'replyTo' | 'subject'>,
): EmailMessage {
  return { ...meta, html: renderHtml(content), text: renderText(content) };
}

function formatReceived(iso: string): string {
  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
  return `${formatted} (UAE time)`;
}

/** Team notification (English) + customer acknowledgement (their language). */
export async function leadEmails(record: StoredLead): Promise<QueuedEmail[]> {
  const team = getTeamRecipient();
  const [t, form, ack, ackForm] = await Promise.all([
    getTranslations({ locale: 'en', namespace: 'Emails' }),
    getTranslations({ locale: 'en', namespace: 'ContactForm' }),
    getTranslations({ locale: record.locale, namespace: 'Emails' }),
    getTranslations({ locale: record.locale, namespace: 'ContactForm' }),
  ]);
  const details = record.details;
  const intent = form(`intents.${record.intent}.title`);
  const service =
    details.service === NOT_SURE_SERVICE
      ? form('serviceNotSure')
      : details.service
        ? ((await getServiceBySlug(details.service, 'en'))?.title ?? details.service)
        : undefined;
  const product = details.product
    ? ((await getProductBySlug(details.product, 'en'))?.name ?? details.product)
    : undefined;

  const notification: EmailContent = {
    locale: 'en',
    heading: t('leadNotifyHeading'),
    paragraphs: [],
    rows: [
      [t('labels.reference'), record.reference],
      [t('labels.type'), intent],
      [t('labels.name'), record.contact.fullName],
      [t('labels.email'), record.contact.email],
      [t('labels.phone'), record.contact.phone],
      [t('labels.company'), record.contact.company],
      [t('labels.service'), service],
      [
        t('labels.budget'),
        details.budget ? form(`budgetOptions.${details.budget as Budget}`) : undefined,
      ],
      [
        t('labels.timeline'),
        details.timeline ? form(`timelineOptions.${details.timeline as Timeline}`) : undefined,
      ],
      [t('labels.product'), product],
      [
        t('labels.teamSize'),
        details.teamSize ? form(`teamSizeOptions.${details.teamSize as TeamSize}`) : undefined,
      ],
      [
        t('labels.partnershipType'),
        details.partnershipType
          ? form(`partnershipOptions.${details.partnershipType as Partnership}`)
          : undefined,
      ],
      [t('labels.website'), details.website],
      [t('labels.message'), record.message],
      [t('labels.campaignSource'), record.source?.source],
      [t('labels.campaignMedium'), record.source?.medium],
      [t('labels.campaignName'), record.source?.campaign],
      [t('labels.language'), t(`languages.${record.locale}`)],
      [t('labels.received'), formatReceived(record.createdAt)],
    ],
    footer: t('teamNote'),
  };

  const acknowledgement: EmailContent = {
    locale: record.locale,
    heading: ack('leadAckHeading'),
    paragraphs: [
      ack('greeting', { name: record.contact.fullName }),
      ack('leadAckBody'),
      ack('referenceLine', { reference: record.reference }),
      ack('leadAckNext'),
      ack('signOff'),
    ],
    rows: [
      [ack('labels.type'), ackForm(`intents.${record.intent}.title`)],
      [ack('labels.message'), record.message],
    ],
    footer: ack('autoNote'),
  };

  return [
    {
      kind: 'leadNotification',
      message: build(notification, {
        to: team,
        replyTo: record.contact.email,
        subject: t('leadNotifySubject', { reference: record.reference, intent }),
      }),
    },
    {
      kind: 'leadAcknowledgement',
      message: build(acknowledgement, {
        to: record.contact.email,
        replyTo: team,
        subject: ack('leadAckSubject', { reference: record.reference }),
      }),
    },
  ];
}

/** Team notification (English) + applicant acknowledgement (their language). */
export async function applicationEmails(record: StoredApplication): Promise<QueuedEmail[]> {
  const team = getTeamRecipient();
  const [t, form, ack] = await Promise.all([
    getTranslations({ locale: 'en', namespace: 'Emails' }),
    getTranslations({ locale: 'en', namespace: 'ApplicationForm' }),
    getTranslations({ locale: record.locale, namespace: 'Emails' }),
  ]);
  const prefix = (locale: 'team' | 'applicant', subject: string) =>
    record.test ? `${locale === 'team' ? t('testPrefix') : ack('testPrefix')} ${subject}` : subject;
  const applicant = record.applicant;
  const sizeKb = Math.max(1, Math.round(record.resume.sizeBytes / 1024));

  const notification: EmailContent = {
    locale: 'en',
    heading: t('appNotifyHeading'),
    paragraphs: [...(record.test ? [t('testNote')] : []), t('resumeNote')],
    rows: [
      [t('labels.reference'), record.reference],
      [t('labels.job'), record.jobTitle],
      [t('labels.name'), applicant.fullName],
      [t('labels.email'), applicant.email],
      [t('labels.phone'), applicant.phone],
      [t('labels.profileUrl'), applicant.profileUrl],
      [t('labels.experience'), form(`experienceOptions.${applicant.experience as Experience}`)],
      [t('labels.location'), applicant.location],
      [t('labels.noticePeriod'), form(`noticeOptions.${applicant.noticePeriod as Notice}`)],
      [t('labels.coverNote'), applicant.coverNote],
      [t('labels.resume'), t('resumeStored', { size: sizeKb })],
      [t('labels.language'), t(`languages.${record.locale}`)],
      [t('labels.received'), formatReceived(record.createdAt)],
    ],
    footer: t('teamNote'),
  };

  const acknowledgement: EmailContent = {
    locale: record.locale,
    heading: ack('appAckHeading'),
    paragraphs: [
      ...(record.test ? [ack('testNote')] : []),
      ack('greeting', { name: applicant.fullName }),
      ack('appAckBody', { title: record.jobTitle }),
      ack('referenceLine', { reference: record.reference }),
      ack('appAckNext'),
      ack('signOff'),
    ],
    rows: [],
    footer: ack('autoNote'),
  };

  return [
    {
      kind: 'applicationNotification',
      message: build(notification, {
        to: team,
        replyTo: applicant.email,
        subject: prefix(
          'team',
          t('appNotifySubject', { reference: record.reference, title: record.jobTitle }),
        ),
      }),
    },
    {
      kind: 'applicationAcknowledgement',
      message: build(acknowledgement, {
        to: applicant.email,
        replyTo: team,
        subject: prefix('applicant', ack('appAckSubject', { reference: record.reference })),
      }),
    },
  ];
}
