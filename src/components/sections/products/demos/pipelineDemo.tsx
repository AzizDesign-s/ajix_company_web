'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { DemoFrame } from '@/components/sections/products/demos/demoFrame';
import { rtlMirror } from '@/lib/utils/direction';

const STAGES = ['new', 'contacted', 'proposal', 'won'] as const;
type Stage = (typeof STAGES)[number];

interface SampleDeal {
  id: 'a' | 'b' | 'c';
  value: number;
  stage: Stage;
}

// Synthetic sample data only — nothing is stored or sent anywhere.
const INITIAL_DEALS: readonly SampleDeal[] = [
  { id: 'a', value: 18000, stage: 'new' },
  { id: 'b', value: 42000, stage: 'contacted' },
  { id: 'c', value: 9500, stage: 'proposal' },
];

const buttonClasses =
  'border-border text-foreground hover:bg-border focus-visible:ring-ring inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40';

// CRM illustration: move sample deals between pipeline stages.
export function PipelineDemo() {
  const t = useTranslations('ProductDemo.crm');
  const format = useFormatter();
  const [deals, setDeals] = useState<readonly SampleDeal[]>(INITIAL_DEALS);
  const [announcement, setAnnouncement] = useState('');
  const boardRef = useRef<HTMLDivElement>(null);
  const movedRef = useRef<{ id: SampleDeal['id']; direction: 1 | -1 } | null>(null);

  // A moved deal is drawn again in another column, which would drop keyboard
  // focus. Put it back on the same button, or on the other one at the end.
  useEffect(() => {
    const moved = movedRef.current;
    if (!moved) return;
    movedRef.current = null;
    const buttons = boardRef.current?.querySelectorAll<HTMLButtonElement>(
      `[data-deal="${moved.id}"] button`,
    );
    if (!buttons || buttons.length < 2) return;
    const [back, forward] = [buttons[0], buttons[1]];
    const [same, other] = moved.direction === 1 ? [forward, back] : [back, forward];
    (same.disabled ? other : same).focus();
  }, [deals]);

  function move(id: SampleDeal['id'], direction: 1 | -1) {
    const deal = deals.find((item) => item.id === id);
    if (!deal) return;
    const nextIndex = STAGES.indexOf(deal.stage) + direction;
    if (nextIndex < 0 || nextIndex >= STAGES.length) return;
    const nextStage = STAGES[nextIndex];
    movedRef.current = { id, direction };
    setDeals(deals.map((item) => (item.id === id ? { ...item, stage: nextStage } : item)));
    setAnnouncement(t('moved', { deal: t(`deals.${id}`), stage: t(`stages.${nextStage}`) }));
  }

  function reset() {
    setDeals(INITIAL_DEALS);
    setAnnouncement('');
  }

  return (
    <DemoFrame title={t('title')} onReset={reset}>
      <div ref={boardRef} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage) => {
          const inStage = deals.filter((deal) => deal.stage === stage);
          const total = inStage.reduce((sum, deal) => sum + deal.value, 0);
          const headingId = `pipeline-stage-${stage}`;
          return (
            <section
              key={stage}
              aria-labelledby={headingId}
              className="border-border bg-background flex min-h-40 flex-col gap-3 rounded-xl border p-3"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 id={headingId} className="text-foreground text-sm font-semibold">
                  {t(`stages.${stage}`)}
                </h3>
                <span className="text-muted text-xs">
                  {t('total', { value: format.number(total, 'aed') })}
                </span>
              </div>
              {inStage.length === 0 ? (
                <p className="text-muted text-xs">{t('empty')}</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {inStage.map((deal) => {
                    const name = t(`deals.${deal.id}`);
                    const index = STAGES.indexOf(deal.stage);
                    return (
                      <li
                        key={deal.id}
                        data-deal={deal.id}
                        className="border-border bg-card rounded-lg border p-3"
                      >
                        <p className="text-foreground text-sm font-medium">{name}</p>
                        <p className="text-muted text-xs">{format.number(deal.value, 'aed')}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => move(deal.id, -1)}
                            disabled={index === 0}
                            aria-label={t('moveBack', { deal: name })}
                            className={buttonClasses}
                          >
                            <ChevronLeft size={16} aria-hidden="true" className={rtlMirror} />
                          </button>
                          <button
                            type="button"
                            onClick={() => move(deal.id, 1)}
                            disabled={index === STAGES.length - 1}
                            aria-label={t('moveForward', { deal: name })}
                            className={buttonClasses}
                          >
                            <ChevronRight size={16} aria-hidden="true" className={rtlMirror} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </DemoFrame>
  );
}
