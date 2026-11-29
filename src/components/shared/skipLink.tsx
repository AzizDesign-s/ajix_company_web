import { useTranslations } from 'next-intl';

// First focusable element on every page; visible only on keyboard focus.
// Pages must render <main id="main-content">.
export function SkipLink() {
  const t = useTranslations('Common');

  return (
    <a
      href="#main-content"
      className="bg-card text-foreground focus-visible:ring-ring sr-only rounded-md text-sm font-medium focus-visible:not-sr-only focus-visible:fixed focus-visible:start-4 focus-visible:top-4 focus-visible:z-100 focus-visible:inline-flex focus-visible:min-h-11 focus-visible:items-center focus-visible:px-4 focus-visible:py-2 focus-visible:ring-2 focus-visible:outline-none"
    >
      {t('skipToContent')}
    </a>
  );
}
