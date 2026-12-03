'use client';

import { useTranslations } from 'next-intl';
import { openConsentSettings } from '@/components/consent/useConsent';
import { cn } from '@/lib/utils/cn';

/** Reopens the cookie choices, so consent is as easy to withdraw as to give. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations('Consent');
  return (
    <button type="button" onClick={openConsentSettings} className={cn('cursor-pointer', className)}>
      {t('settings')}
    </button>
  );
}
