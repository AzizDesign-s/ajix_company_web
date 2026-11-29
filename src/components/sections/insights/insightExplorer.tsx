'use client';

import { useSearchParams } from 'next/navigation';
import { useFormatter, useTranslations } from 'next-intl';
import { InsightList, type InsightCardData } from '@/components/sections/insights/insightCard';
import type { SelectOption } from '@/components/ui/select';
import { cn } from '@/lib/utils/cn';

export interface InsightItem extends InsightCardData {
  category: string;
}

interface InsightExplorerProps {
  items: readonly InsightItem[];
  categories: readonly SelectOption[];
}

// Category filter kept in the URL (?category=), shown only when posts exist
// in two or more categories. Unknown values are ignored.
export function InsightExplorer({ items, categories }: InsightExplorerProps) {
  const t = useTranslations('InsightsPage');
  const format = useFormatter();
  const searchParams = useSearchParams();

  if (categories.length < 2) return <InsightList items={items} />;

  const requested = searchParams.get('category') ?? '';
  const active = categories.some((option) => option.value === requested) ? requested : '';
  const filtered = active === '' ? items : items.filter((item) => item.category === active);

  function select(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set('category', value);
    else params.delete('category');
    const query = params.toString();
    const { pathname } = window.location;
    window.history.replaceState(null, '', query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <div role="group" aria-label={t('filtersTitle')} className="flex flex-wrap gap-3">
        {[{ value: '', label: t('all') }, ...categories].map((option) => {
          const pressed = active === option.value;
          return (
            <button
              key={option.value || 'all'}
              type="button"
              aria-pressed={pressed}
              onClick={() => select(option.value)}
              className={cn(
                'focus-visible:ring-ring inline-flex h-10 cursor-pointer items-center rounded-full border px-5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none',
                pressed
                  ? 'border-primary bg-primary text-on-accent'
                  : 'border-border bg-card text-foreground hover:bg-border',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <p role="status" className="text-muted text-sm">
        {t('results', { count: filtered.length, shown: format.number(filtered.length, 'integer') })}
      </p>

      <InsightList items={filtered} />
    </div>
  );
}
