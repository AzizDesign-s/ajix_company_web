import { useTranslations } from 'next-intl';
import { searchQuickLinks } from '@/config/search';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

interface QuickLinksProps {
  /** Called when a link is chosen (e.g. to close the search dialog). */
  onNavigate?: () => void;
  className?: string;
}

// Discovery links for the search dialog and empty / no-result searches.
export function QuickLinks({ onNavigate, className }: QuickLinksProps) {
  const t = useTranslations('Search');

  return (
    <nav aria-label={t('quickLinksTitle')} className={cn('flex flex-col gap-3', className)}>
      <p aria-hidden="true" className="text-muted text-xs font-semibold tracking-widest uppercase">
        {t('quickLinksTitle')}
      </p>
      <ul className="flex flex-wrap gap-2">
        {searchQuickLinks.map((link) => (
          <li key={link.key}>
            <Link
              href={link.href}
              onClick={onNavigate}
              className="border-border bg-card text-foreground hover:bg-border focus-visible:ring-ring inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              {t(`quickLinks.${link.key}`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
