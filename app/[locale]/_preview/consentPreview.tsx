'use client';

import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnalyticsTools } from '@/components/analytics/analyticsTools';
import { CookieConsent } from '@/components/consent/cookieConsent';
import { CookieSettingsButton } from '@/components/consent/cookieSettingsButton';

const subscribe = () => () => {};

// Invented IDs. In preview mode no provider is ever contacted.
const PREVIEW_IDS = { ga4: 'G-PREVIEW000', clarity: 'preview000', metaPixel: '0000000000' };

// Shows the cookie banner while it is switched off for the site. It is placed
// directly in <body>, outside the page transition, like in the real layout.
export function ConsentPreview({ showBanner }: { showBanner: boolean }) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <>
      <CookieSettingsButton className="border-border bg-card text-foreground focus-visible:ring-ring h-11 rounded-lg border px-6 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none" />
      {showBanner && <AnalyticsTools ids={PREVIEW_IDS} preview />}
      {mounted && showBanner && createPortal(<CookieConsent />, document.body)}
    </>
  );
}
