'use client';

import { useId, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { DemoFrame } from '@/components/sections/products/demos/demoFrame';
import { controlClasses } from '@/components/ui/field';
import { cn } from '@/lib/utils/cn';

// Synthetic sample data only — nothing is stored or sent anywhere.
const SAMPLE_ANNUAL_LEAVE = 22;
const DAY_OPTIONS = [1, 2, 3, 4, 5] as const;

// HRMS illustration: submit sample leave requests and watch the sample
// balance update.
export function LeaveDemo() {
  const t = useTranslations('ProductDemo.hrms');
  const format = useFormatter();
  const selectId = useId();
  const [days, setDays] = useState(2);
  const [requests, setRequests] = useState<readonly number[]>([]);
  const [announcement, setAnnouncement] = useState('');

  const balance = SAMPLE_ANNUAL_LEAVE - requests.reduce((sum, value) => sum + value, 0);
  const daysLabel = (count: number) => t('days', { count, days: format.number(count, 'integer') });

  function submit() {
    if (days > balance) {
      setAnnouncement(t('tooMany'));
      return;
    }
    setRequests([...requests, days]);
    setAnnouncement(t('submitted'));
  }

  function reset() {
    setDays(2);
    setRequests([]);
    setAnnouncement('');
  }

  return (
    <DemoFrame title={t('title')} onReset={reset}>
      <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
        <div className="border-border bg-background flex flex-col gap-2 rounded-xl border p-5">
          <p className="text-muted text-xs">{t('balanceLabel')}</p>
          <p
            data-testid="leave-balance"
            className="font-heading text-foreground text-3xl font-bold"
          >
            {daysLabel(balance)}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex min-w-40 flex-col gap-2">
              <label htmlFor={selectId} className="text-foreground text-sm font-medium">
                {t('daysLabel')}
              </label>
              <select
                id={selectId}
                value={days}
                onChange={(event) => setDays(Number(event.target.value))}
                className={cn(controlClasses, 'cursor-pointer')}
              >
                {DAY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {daysLabel(option)}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={submit}
              className="bg-primary text-on-accent hover:bg-blue-light focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-12 cursor-pointer items-center rounded-lg px-5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {t('submit')}
            </button>
          </div>

          <div>
            <p className="text-foreground text-sm font-semibold">{t('requestsTitle')}</p>
            {requests.length === 0 ? (
              <p className="text-muted mt-2 text-sm">{t('none')}</p>
            ) : (
              <ol className="mt-2 flex flex-col gap-2">
                {requests.map((value, index) => (
                  <li
                    key={`${index}-${value}`}
                    className="border-border bg-background text-foreground rounded-lg border px-4 py-2 text-sm"
                  >
                    {t('request', {
                      number: format.number(index + 1, 'integer'),
                      count: value,
                      days: format.number(value, 'integer'),
                    })}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </DemoFrame>
  );
}
