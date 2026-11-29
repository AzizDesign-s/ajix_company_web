import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type AlertTone = 'info' | 'success' | 'error';

const TONES = {
  info: { Icon: Info, className: 'border-primary/40', iconClassName: 'text-primary' },
  success: { Icon: CircleCheck, className: 'border-success/40', iconClassName: 'text-success' },
  error: { Icon: CircleAlert, className: 'border-danger/40', iconClassName: 'text-danger' },
} as const;

interface AlertProps {
  tone?: AlertTone;
  children: ReactNode;
  className?: string;
}

// Accessible feedback message. Errors use role="alert" (interrupting);
// info and success use role="status" (polite). Text stays in the foreground
// colour so contrast never depends on the tone colour.
export function Alert({ tone = 'info', children, className }: AlertProps) {
  const { Icon, className: toneClassName, iconClassName } = TONES[tone];

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'bg-card text-foreground flex items-start gap-3 rounded-lg border p-4 text-sm',
        toneClassName,
        className,
      )}
    >
      <Icon aria-hidden="true" size={18} className={cn('mt-0.5 shrink-0', iconClassName)} />
      <div>{children}</div>
    </div>
  );
}
