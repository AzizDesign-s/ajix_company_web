'use client';

import { ArrowUp } from 'lucide-react';
import { useTranslations } from 'next-intl';

// Footer back-to-top control (reference design). An explicit
// behavior: 'smooth' would bypass the CSS reduced-motion override, so the
// preference is checked here.
export function BackToTop() {
  const t = useTranslations('Footer');

  function scrollToTop() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="text-foreground/70 hover:text-foreground focus-visible:ring-ring -mx-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      {t('backToTop')}
      <ArrowUp size={14} aria-hidden="true" />
    </button>
  );
}
