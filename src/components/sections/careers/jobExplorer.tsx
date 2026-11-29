'use client';

import { useId } from 'react';
import { useSearchParams } from 'next/navigation';
import { useFormatter, useTranslations } from 'next-intl';
import { JobList, type JobCardData } from '@/components/sections/careers/jobCard';
import { Select, type SelectOption } from '@/components/ui/select';

export interface JobItem extends JobCardData {
  department: string;
  employmentType: string;
  location: string;
}

/** Filters appear only once there are enough open roles to filter. */
export const MIN_JOBS_FOR_FILTERS = 2;

const FILTER_KEYS = ['department', 'type', 'location'] as const;
type FilterKey = (typeof FILTER_KEYS)[number];

interface JobExplorerProps {
  items: readonly JobItem[];
  options: Record<FilterKey, readonly SelectOption[]>;
}

// Client-side filters over open jobs, kept in the URL
// (?department=&type=&location=) so filtered views can be shared. The page
// itself stays static. Unknown query values are ignored.
export function JobExplorer({ items, options }: JobExplorerProps) {
  const t = useTranslations('CareersPage');
  const format = useFormatter();
  const searchParams = useSearchParams();
  const ids: Record<FilterKey, string> = {
    department: useId(),
    type: useId(),
    location: useId(),
  };

  function valid(key: FilterKey): string {
    const value = searchParams.get(key) ?? '';
    return options[key].some((option) => option.value === value) ? value : '';
  }

  function replaceQuery(params: URLSearchParams) {
    const query = params.toString();
    const { pathname } = window.location;
    window.history.replaceState(null, '', query ? `${pathname}?${query}` : pathname);
  }

  function setFilter(key: FilterKey, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    replaceQuery(params);
  }

  function clearFilters() {
    const params = new URLSearchParams(searchParams.toString());
    FILTER_KEYS.forEach((key) => params.delete(key));
    replaceQuery(params);
  }

  if (items.length < MIN_JOBS_FOR_FILTERS) return <JobList items={items} />;

  const selected: Record<FilterKey, string> = {
    department: valid('department'),
    type: valid('type'),
    location: valid('location'),
  };
  const labels: Record<FilterKey, string> = {
    department: t('departmentLabel'),
    type: t('typeLabel'),
    location: t('locationLabel'),
  };
  const filtered = items.filter(
    (item) =>
      (selected.department === '' || item.department === selected.department) &&
      (selected.type === '' || item.employmentType === selected.type) &&
      (selected.location === '' || item.location === selected.location),
  );
  const hasFilter = FILTER_KEYS.some((key) => selected[key] !== '');

  return (
    <div className="flex w-full flex-col gap-8">
      <div
        role="group"
        aria-label={t('filtersTitle')}
        className="border-border bg-card flex flex-wrap items-end gap-4 rounded-2xl border p-5"
      >
        {FILTER_KEYS.map((key) => (
          <div key={key} className="flex min-w-48 flex-1 flex-col gap-2">
            <label htmlFor={ids[key]} className="text-foreground text-sm font-medium">
              {labels[key]}
            </label>
            <Select
              id={ids[key]}
              value={selected[key]}
              onChange={(event) => setFilter(key, event.target.value)}
              options={[{ value: '', label: t('all') }, ...options[key]]}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={clearFilters}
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
        <JobList items={filtered} />
      )}
    </div>
  );
}
