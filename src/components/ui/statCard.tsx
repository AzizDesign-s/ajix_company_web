import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface StatCardProps {
  value: ReactNode;
  label: string;
  className?: string;
  /** Entrance delay in milliseconds (CSS reveal, reduced-motion aware). */
  delayMs?: number;
}

// Floating metric card. Only verified figures may be shown in production.
export function StatCard({ value, label, className, delayMs = 0 }: StatCardProps) {
  return (
    <div
      className={cn('hero-reveal', className)}
      style={{ '--reveal-delay': `${delayMs}ms` } as CSSProperties}
    >
      <div className="animate-float border-border bg-card flex flex-col items-start justify-center rounded-lg border px-4 py-3">
        <p className="font-heading bg-gradient-primary bg-clip-text text-3xl font-bold text-transparent">
          {value}
        </p>
        <p className="text-muted text-sm">{label}</p>
      </div>
    </div>
  );
}
