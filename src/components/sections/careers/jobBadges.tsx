import { cn } from '@/lib/utils/cn';

const pill =
  'text-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium';

interface JobStatusBadgeProps {
  open: boolean;
  label: string;
  /** Screen-reader prefix, e.g. "Status". */
  statusLabel: string;
}

// Open/closed pill. Text stays in the foreground colour (contrast never
// depends on the dot).
export function JobStatusBadge({ open, label, statusLabel }: JobStatusBadgeProps) {
  return (
    <span className={cn(pill, 'border-border bg-card')}>
      <span
        aria-hidden="true"
        className={cn('h-2 w-2 shrink-0 rounded-full', open ? 'bg-success' : 'bg-muted')}
      />
      <span className="sr-only">{statusLabel}: </span>
      {label}
    </span>
  );
}

export function JobSampleBadge({ label }: { label: string }) {
  return <span className={cn(pill, 'border-warning/40 bg-warning/10')}>{label}</span>;
}
