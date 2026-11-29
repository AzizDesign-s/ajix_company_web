'use client';

import { useId, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface DemoFrameProps {
  title: string;
  onReset: () => void;
  children: ReactNode;
}

// Frame for synthetic demos: always shows the "sample data, not the actual
// product interface" label, which is also the group's description.
export function DemoFrame({ title, onReset, children }: DemoFrameProps) {
  const t = useTranslations('ProductDemo');
  const labelId = useId();

  return (
    <div
      role="group"
      aria-label={title}
      aria-describedby={labelId}
      className="border-border bg-card shadow-card rounded-2xl border"
    >
      <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <p className="text-foreground text-sm font-semibold">{title}</p>
        <div className="flex flex-wrap items-center gap-3">
          <p
            id={labelId}
            className="border-warning/40 bg-warning/10 text-foreground rounded-full border px-3 py-1 text-xs font-medium"
          >
            {t('label')}
          </p>
          <button
            type="button"
            onClick={onReset}
            className="border-border text-foreground hover:bg-border focus-visible:ring-ring inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
          >
            <RotateCcw size={14} aria-hidden="true" />
            {t('reset')}
          </button>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}
