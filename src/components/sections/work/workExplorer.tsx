'use client';

import { useId, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { CaseStudyCard, type CaseStudyCardData } from '@/components/sections/work/caseStudyCard';
import { Select, type SelectOption } from '@/components/ui/select';

export interface WorkItem extends CaseStudyCardData {
  serviceSlugs: string[];
  industryKeys: string[];
}

interface WorkExplorerProps {
  items: readonly WorkItem[];
  serviceOptions: readonly SelectOption[];
  industryOptions: readonly SelectOption[];
}

// Client-side filters over approved case studies (page stays static).
export function WorkExplorer({ items, serviceOptions, industryOptions }: WorkExplorerProps) {
  const t = useTranslations('WorkPage');
  const format = useFormatter();
  const serviceId = useId();
  const industryId = useId();
  const [service, setService] = useState('');
  const [industry, setIndustry] = useState('');

  const filtered = items.filter(
    (item) =>
      (service === '' || item.serviceSlugs.includes(service)) &&
      (industry === '' || item.industryKeys.includes(industry)),
  );
  const hasFilter = service !== '' || industry !== '';

  return (
    <div className="flex w-full flex-col gap-8">
      <div
        role="group"
        aria-label={t('filtersTitle')}
        className="border-border bg-card flex flex-wrap items-end gap-4 rounded-2xl border p-5"
      >
        <div className="flex min-w-56 flex-1 flex-col gap-2">
          <label htmlFor={serviceId} className="text-foreground text-sm font-medium">
            {t('serviceLabel')}
          </label>
          <Select
            id={serviceId}
            value={service}
            onChange={(event) => setService(event.target.value)}
            options={[{ value: '', label: t('all') }, ...serviceOptions]}
          />
        </div>
        <div className="flex min-w-56 flex-1 flex-col gap-2">
          <label htmlFor={industryId} className="text-foreground text-sm font-medium">
            {t('industryLabel')}
          </label>
          <Select
            id={industryId}
            value={industry}
            onChange={(event) => setIndustry(event.target.value)}
            options={[{ value: '', label: t('all') }, ...industryOptions]}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setService('');
            setIndustry('');
          }}
          disabled={!hasFilter}
          className="border-border text-foreground hover:bg-border focus-visible:ring-ring inline-flex h-12 cursor-pointer items-center rounded-lg border px-5 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t('clear')}
        </button>
      </div>

      <p role="status" className="text-muted text-sm">
        {t('results', { count: filtered.length, shown: format.number(filtered.length, 'integer') })}
      </p>

      {filtered.length === 0 ? (
        <p className="border-border text-muted rounded-2xl border border-dashed p-8 text-center">
          {t('empty')}
        </p>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <li key={item.slug} className="h-full">
              <CaseStudyCard item={item} readLabel={t('read')} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
