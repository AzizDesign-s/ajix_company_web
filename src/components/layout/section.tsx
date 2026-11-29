import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface SectionProps {
  children: ReactNode;
  className?: string;
  id?: string;
  /** id of the heading that names this section (exposes it as a region). */
  labelledBy?: string;
}

// Standard section wrapper: consistent max-width and vertical rhythm across
// pages. Not used for full-bleed hero layouts.
export function Section({ children, className, id, labelledBy }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        'mx-auto flex max-w-7xl flex-col items-center px-6 pt-25 pb-25 md:px-10',
        className,
      )}
    >
      {children}
    </section>
  );
}
