'use client';

import { useLocale, useTranslations } from 'next-intl';
import { getPathname, usePathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

// Each locale links to the other one. The label is written in the target
// language so speakers of that language recognise it instantly.
const TARGET: Record<Locale, { locale: Locale; label: string }> = {
  en: { locale: 'ar', label: 'عربي' },
  ar: { locale: 'en', label: 'EN' },
};

interface LanguageSwitcherProps {
  className?: string;
}

// A plain <a> (full document load) on purpose: switching locale changes the
// root layout's lang/dir and head, so a fresh server render is correct and
// avoids React re-creating the inline theme script on the client
// ("Encountered a script tag…"). The middleware still sets NEXT_LOCALE.
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const t = useTranslations('Language');
  const locale = useLocale();
  const pathname = usePathname();
  const target = TARGET[locale];
  const href = getPathname({ href: pathname, locale: target.locale });

  return (
    <a
      href={href}
      hrefLang={target.locale}
      className={cn(
        'border-border bg-card text-foreground hover:bg-border focus-visible:ring-ring inline-flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none',
        className,
      )}
    >
      <span lang={target.locale}>{target.label}</span>
      <span className="sr-only">{t('switchHint')}</span>
    </a>
  );
}
