import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

type CardElement = 'div' | 'article' | 'section' | 'li';

interface CardProps {
  children: ReactNode;
  className?: string;
  as?: CardElement;
}

// Plain theme-aware surface. Use SpotlightCard for interactive card grids.
export function Card({ children, className, as: Element = 'div' }: CardProps) {
  return (
    <Element
      className={cn(
        'border-border bg-card shadow-card flex flex-col rounded-lg border p-6',
        className,
      )}
    >
      {children}
    </Element>
  );
}
