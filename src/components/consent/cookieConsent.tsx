'use client';

import { useEffect, useRef, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import {
  closeConsentSettings,
  openConsentSettings,
  saveConsent,
  useConsent,
  useConsentSettingsOpen,
} from '@/components/consent/useConsent';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog } from '@/components/ui/dialog';
import { staticRoutes } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { ACCEPT_ALL, REJECT_ALL, type ConsentSelection } from '@/lib/consent/consent';

function Purpose({ title, text }: { title: string; text: string }) {
  return (
    <>
      <span className="block font-semibold">{title}</span>
      <span className="text-muted mt-1 block">{text}</span>
    </>
  );
}

// Not a modal: visitors can read the page before choosing.
function Banner() {
  const t = useTranslations('Consent');
  const ref = useRef<HTMLElement>(null);

  // Keeps keyboard focus from being hidden behind the banner.
  useEffect(() => {
    const root = document.documentElement;
    root.style.scrollPaddingBottom = `${(ref.current?.offsetHeight ?? 0) + 32}px`;
    return () => {
      root.style.scrollPaddingBottom = '';
    };
  }, []);

  return (
    <section
      ref={ref}
      aria-labelledby="cookie-banner-title"
      data-testid="cookie-banner"
      className="border-border bg-card text-foreground fixed inset-x-4 bottom-4 z-50 mx-auto flex max-h-[80vh] max-w-4xl flex-col gap-4 overflow-y-auto rounded-2xl border p-5 shadow-2xl md:p-6 print:hidden"
    >
      <h2 id="cookie-banner-title" className="font-heading text-xl font-semibold">
        {t('title')}
      </h2>
      <p className="text-muted text-sm leading-relaxed">
        {t('text')}{' '}
        <Link
          href={staticRoutes.privacyPolicy}
          className="text-eyebrow focus-visible:ring-ring rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none"
        >
          {t('policyLink')}
        </Link>
      </p>
      {/* Accept and reject look the same: neither choice is pushed. */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button size="md" onClick={() => saveConsent(ACCEPT_ALL)}>
          {t('acceptAll')}
        </Button>
        <Button size="md" onClick={() => saveConsent(REJECT_ALL)}>
          {t('rejectAll')}
        </Button>
        <Button size="md" variant="surface" onClick={openConsentSettings}>
          {t('choose')}
        </Button>
      </div>
    </section>
  );
}

function SettingsForm({ current }: { current: ConsentSelection }) {
  const t = useTranslations('Consent');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    saveConsent({ analytics: data.has('analytics'), advertising: data.has('advertising') });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-6">
      <p className="text-muted text-sm leading-relaxed">{t('settingsText')}</p>
      <Checkbox
        id="consent-necessary"
        defaultChecked
        disabled
        label={<Purpose title={t('necessaryTitle')} text={t('necessaryText')} />}
      />
      <Checkbox
        id="consent-analytics"
        name="analytics"
        defaultChecked={current.analytics}
        label={<Purpose title={t('analyticsTitle')} text={t('analyticsText')} />}
      />
      <Checkbox
        id="consent-advertising"
        name="advertising"
        defaultChecked={current.advertising}
        label={<Purpose title={t('advertisingTitle')} text={t('advertisingText')} />}
      />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="md">
          {t('save')}
        </Button>
        <Button size="md" variant="surface" onClick={() => saveConsent(ACCEPT_ALL)}>
          {t('acceptAll')}
        </Button>
        <Button size="md" variant="surface" onClick={() => saveConsent(REJECT_ALL)}>
          {t('rejectAll')}
        </Button>
      </div>
    </form>
  );
}

// Cookie banner and settings dialog (Sprint 40). Optional purposes are off
// until the visitor turns them on, and the choice can be changed at any time
// with CookieSettingsButton.
export function CookieConsent() {
  const t = useTranslations('Consent');
  const choice = useConsent();
  const settingsOpen = useConsentSettingsOpen();

  return (
    <>
      {choice === null && <Banner />}
      <Dialog
        open={settingsOpen}
        onClose={closeConsentSettings}
        title={t('settings')}
        className="w-[min(92vw,40rem)]"
      >
        {settingsOpen && <SettingsForm current={choice ?? REJECT_ALL} />}
      </Dialog>
    </>
  );
}
