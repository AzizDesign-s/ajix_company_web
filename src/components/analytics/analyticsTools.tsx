'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useConsent } from '@/components/consent/useConsent';
import { analyticsIds, type AnalyticsIds } from '@/config/analytics';
import { siteConfig } from '@/config/site';
import { noteCampaign, syncAnalytics, trackPageView } from '@/lib/analytics/runtime';
import { REJECT_ALL } from '@/lib/consent/consent';

// Only the real domain is measured: never localhost or a preview address.
function isLiveSite(): boolean {
  const live = new URL(siteConfig.url);
  return live.protocol === 'https:' && window.location.origin === live.origin;
}

interface AnalyticsToolsProps {
  ids?: AnalyticsIds;
  /** Preview page: prepares everything but never contacts a provider. */
  preview?: boolean;
}

// Runs the analytics and advertising tools the visitor allowed (Sprint 41).
export function AnalyticsTools({ ids = analyticsIds, preview = false }: AnalyticsToolsProps) {
  const choice = useConsent();
  const pathname = usePathname();

  useEffect(() => {
    if (!preview && !isLiveSite()) return;
    noteCampaign();
    // undefined: the saved choice has not been read yet.
    if (choice === undefined) return;
    syncAnalytics(ids, choice ?? REJECT_ALL, preview);
    trackPageView(pathname);
  }, [choice, ids, pathname, preview]);

  return null;
}
