import type { ReactNode } from 'react';
import { Reveal } from '@/components/shared/reveal';
import { cn } from '@/lib/utils/cn';

interface SectionHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: 'start' | 'center' | 'end';
  /** Optional action beside the header, e.g. a "View all" button. */
  action?: ReactNode;
  className?: string;
  titleId?: string;
  /** Heading level; h2 for sections, h1 for page headers. */
  as?: 'h1' | 'h2';
}

// Section heading with gradient-line eyebrow (reference design). Fades and
// rises into view once (app/chrome.css .reveal-rise); instant with reduced
// motion and fully visible without JavaScript.
export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'start',
  action,
  className,
  titleId,
  as: Heading = 'h2',
}: SectionHeaderProps) {
  const isCenter = align === 'center';
  const isEnd = align === 'end';

  return (
    <Reveal
      className={cn(
        'reveal-rise flex w-full flex-col gap-6 md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div
        className={cn(
          'flex max-w-2xl flex-col gap-4',
          isCenter && 'mx-auto items-center text-center',
          isEnd && 'ms-auto items-end text-end',
        )}
      >
        {eyebrow && (
          <div className="flex items-center gap-3">
            {!isEnd && <span aria-hidden="true" className="bg-gradient-primary h-px w-8" />}
            <span className="text-eyebrow text-xs font-semibold tracking-widest uppercase">
              {eyebrow}
            </span>
            {(isCenter || isEnd) && (
              <span aria-hidden="true" className="bg-gradient-primary h-px w-8" />
            )}
          </div>
        )}

        <Heading
          id={titleId}
          className="font-heading text-foreground text-3xl font-semibold tracking-tight md:text-4xl"
        >
          {title}
        </Heading>
        {description && <p className="text-muted text-base leading-relaxed">{description}</p>}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
