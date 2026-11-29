import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils/cn';
import type { ProductStatus } from '@/types/content';

const DOT: Record<ProductStatus, string> = {
  concept: 'bg-muted',
  development: 'bg-warning',
  beta: 'bg-primary',
  live: 'bg-success',
};

interface ProductStatusBadgeProps {
  status: ProductStatus;
  className?: string;
}

// Release-status pill. Text stays in the foreground colour (contrast never
// depends on the dot); screen readers hear "Status: In development".
export function ProductStatusBadge({ status, className }: ProductStatusBadgeProps) {
  const t = useTranslations('ProductStatus');

  return (
    <span
      className={cn(
        'border-border bg-card text-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium',
        className,
      )}
    >
      <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-full', DOT[status])} />
      <span className="sr-only">{t('label')}: </span>
      {t(status)}
    </span>
  );
}
