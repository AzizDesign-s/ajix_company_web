'use client';

import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
}

// Shown when a page fails (Sprint 43). The navbar and footer stay usable, and
// no technical details are shown.
export default function ErrorPage({ retry }: ErrorPageProps) {
  const t = useTranslations('ErrorPage');
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Moves keyboard and screen reader users to the message.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="font-heading text-foreground text-3xl font-semibold focus:outline-none md:text-4xl"
      >
        {t('title')}
      </h1>
      <p className="text-muted max-w-xl leading-relaxed">{t('description')}</p>
      <a
        href={`mailto:${siteConfig.contactEmail}`}
        dir="ltr"
        className="text-eyebrow focus-visible:ring-ring rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none"
      >
        {siteConfig.contactEmail}
      </a>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Button variant="gradient" size="md" onClick={() => retry()}>
          {t('retry')}
        </Button>
        <Button variant="surface" size="md" href="/">
          {t('home')}
        </Button>
      </div>
    </main>
  );
}
