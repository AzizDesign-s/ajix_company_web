import { ChevronRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ContentText } from '@/components/shared/contentText';
import { JsonLd } from '@/components/shared/jsonLd';
import { Link } from '@/i18n/navigation';
import { breadcrumbData } from '@/lib/seo/structuredData';
import { cn } from '@/lib/utils/cn';
import { rtlMirror } from '@/lib/utils/direction';

export interface BreadcrumbItem {
  label: string;
  /** Omit for the current page (always the last item). */
  href?: string;
}

interface BreadcrumbsProps {
  /** Trail after Home, ending with the current page. */
  items: readonly BreadcrumbItem[];
  className?: string;
}

// Breadcrumb trail with matching structured data. Home is prepended
// automatically; the last item is the current page (aria-current, not a
// link). Separators mirror in RTL.
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const t = useTranslations('Breadcrumbs');
  const locale = useLocale();
  const trail: BreadcrumbItem[] = [{ label: t('home'), href: '/' }, ...items];

  return (
    <nav aria-label={t('label')} className={className}>
      <JsonLd data={breadcrumbData(trail, locale)} />
      <ol className="text-muted flex flex-wrap items-center gap-1 text-sm">
        {trail.map((item, index) => {
          const isLast = index === trail.length - 1;
          return (
            <li key={`${index}-${item.label}`} className="flex items-center gap-1">
              {index > 0 && (
                <ChevronRight size={14} aria-hidden="true" className={cn('shrink-0', rtlMirror)} />
              )}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(isLast && 'text-foreground font-medium')}
                >
                  <ContentText>{item.label}</ContentText>
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="hover:text-foreground focus-visible:ring-ring inline-flex min-h-10 items-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                  <ContentText>{item.label}</ContentText>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
