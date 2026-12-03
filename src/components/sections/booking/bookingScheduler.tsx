'use client';

import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { BOOKING_TOPICS, calendlyUrl, type BookingTopic } from '@/config/booking';
import { Link } from '@/i18n/navigation';
import { trackEvent } from '@/lib/analytics/runtime';

const CALENDLY_ORIGIN = 'https://calendly.com';

const linkClasses =
  'text-eyebrow focus-visible:ring-ring rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none';

interface BookingSchedulerProps {
  baseUrl: string;
  initialTopic: BookingTopic;
  /** Contact-form fallback per topic. */
  fallbackHrefs: Record<BookingTopic, string>;
}

// Topic choice + click-to-load Calendly scheduler (Sprint 35). Nothing from
// Calendly loads until the visitor asks for it. A booking is detected from
// Calendly's own postMessage event (origin-checked); Calendly sends the
// confirmation email and calendar invite.
export function BookingScheduler({ baseUrl, initialTopic, fallbackHrefs }: BookingSchedulerProps) {
  const t = useTranslations('BookingPage');
  const p = useTranslations('ProductCta');
  const [topic, setTopic] = useState<BookingTopic>(initialTopic);
  const [embedDomain, setEmbedDomain] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    if (!embedDomain) return;
    function handleMessage(event: MessageEvent) {
      if (event.origin !== CALENDLY_ORIGIN) return;
      const data: unknown = event.data;
      if (
        typeof data === 'object' &&
        data !== null &&
        (data as { event?: unknown }).event === 'calendly.event_scheduled'
      ) {
        setBooked(true);
        trackEvent('booking_reported', { topic });
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [embedDomain, topic]);

  if (booked) {
    return (
      <div className="border-border bg-card flex flex-col gap-4 rounded-2xl border p-8">
        <h2
          id="booking-scheduler-title"
          ref={(node) => {
            node?.focus();
          }}
          tabIndex={-1}
          className="font-heading text-foreground text-2xl font-semibold focus:outline-none"
        >
          {t('bookedTitle')}
        </h2>
        <p className="text-foreground/80 leading-relaxed">{t('bookedText')}</p>
      </div>
    );
  }

  const topicLabel = t(`topics.${topic}.title`);

  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="text-foreground text-sm font-medium">{t('topicLegend')}</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {BOOKING_TOPICS.map((option) => (
            <label
              key={option}
              className="border-border bg-card has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:ring-ring flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-2"
            >
              <input
                type="radio"
                name="topic"
                value={option}
                checked={topic === option}
                onChange={() => setTopic(option)}
                className="accent-primary mt-0.5 h-5 w-5 shrink-0 cursor-pointer focus-visible:outline-none"
              />
              <span>
                <span className="text-foreground block text-sm font-semibold">
                  {t(`topics.${option}.title`)}
                </span>
                <span className="text-muted mt-1 block text-xs">
                  {t(`topics.${option}.description`)}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {topic !== 'consultation' && <p className="text-muted text-sm">{p('previewNote')}</p>}

      <div className="border-border bg-card flex flex-col gap-5 rounded-2xl border p-6">
        <h2
          id="booking-scheduler-title"
          className="font-heading text-foreground text-2xl font-semibold"
        >
          {t('schedulerTitle')}
        </h2>

        {embedDomain ? (
          <iframe
            key={topic}
            title={t('iframeTitle', { topic: topicLabel })}
            src={calendlyUrl(baseUrl, topic, { embedDomain })}
            className="h-[720px] w-full rounded-xl border-0 bg-white"
          />
        ) : (
          <>
            <p className="text-muted text-sm leading-relaxed">
              {t('loadNote')}{' '}
              <a
                href="https://calendly.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className={linkClasses}
              >
                {t('calendlyPrivacy')}
              </a>
            </p>
            <div>
              <Button
                variant="gradient"
                size="md"
                onClick={() => {
                  setEmbedDomain(window.location.host);
                  trackEvent('booking_open', { topic, method: 'embed' });
                }}
              >
                {t('loadButton')}
              </Button>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <a
            href={calendlyUrl(baseUrl, topic)}
            onClick={() => trackEvent('booking_open', { topic, method: 'new_tab' })}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClasses} inline-flex items-center gap-1`}
          >
            {t('openNewTab')}
            <ExternalLink size={14} aria-hidden="true" />
          </a>
          <span className="text-muted">
            {t('preferForm')}{' '}
            <Link href={fallbackHrefs[topic]} className={linkClasses}>
              {t('preferFormLink')}
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
