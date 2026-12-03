import type { ReactNode } from 'react';
import { Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { CookieSettingsButton } from '@/components/consent/cookieSettingsButton';
import { BackToTop } from '@/components/layout/backToTop';
import { FooterGrid } from '@/components/layout/footerGrid';
import { FooterWordmark } from '@/components/layout/footerWordmark';
import { Logo } from '@/components/shared/logo';
import { cookieConsentEnabled } from '@/config/consent';
import {
  companyNavigation,
  contactNavigation,
  legalNavigation,
  megaMenus,
} from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { Link } from '@/i18n/navigation';
import type { DownloadView } from '@/lib/content/downloads';

const linkClasses =
  'text-muted hover:text-foreground focus-visible:ring-ring inline-flex min-h-10 items-center rounded-md text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none';

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-foreground text-sm font-semibold">{title}</h2>
      <ul className="flex flex-col">{children}</ul>
    </div>
  );
}

// Corporate footer (reference grid + wordmark, company link columns).
export function Footer({ companyProfile }: { companyProfile?: DownloadView }) {
  const t = useTranslations('Footer');
  const n = useTranslations('Navigation');
  const m = useTranslations('MegaMenu');
  // Rendered at build time; the year updates with each deployment.
  const year = String(new Date().getFullYear());
  const profile = companyProfile;
  const [emailName, emailDomain] = siteConfig.contactEmail.split('@');

  return (
    <footer className="border-border bg-background relative overflow-hidden border-t">
      <FooterGrid />

      <div className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-10 md:px-10">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_3fr]">
          <div className="flex flex-col gap-4">
            <Logo variant="full" className="self-start" />
            <p className="text-muted max-w-xs text-sm leading-relaxed">{t('intro')}</p>
          </div>

          <nav aria-label={t('navLabel')} className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <FooterColumn title={n('services')}>
              {megaMenus.services.items.map((item) => (
                <li key={item.key}>
                  <Link href={item.href} className={linkClasses}>
                    {m(`items.${item.key}.title`)}
                  </Link>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title={n('products')}>
              {megaMenus.products.items.map((item) => (
                <li key={item.key}>
                  <Link href={item.href} className={linkClasses}>
                    {m(`items.${item.key}.title`)}
                  </Link>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title={t('company')}>
              {companyNavigation.map((item) => (
                <li key={item.key}>
                  <Link href={item.href} className={linkClasses}>
                    {n(item.key)}
                  </Link>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title={t('getInTouch')}>
              {contactNavigation.map((item) => (
                <li key={item.key}>
                  <Link href={item.href} className={linkClasses}>
                    {n(item.key)}
                  </Link>
                </li>
              ))}
              <li>
                <a href={`mailto:${siteConfig.contactEmail}`} className={`${linkClasses} gap-2`}>
                  <Mail size={16} aria-hidden="true" />
                  {/* Very small screens: the address may wrap after the @. */}
                  <span dir="ltr" className="whitespace-nowrap max-[350px]:whitespace-normal">
                    {emailName}@<wbr />
                    {emailDomain}
                  </span>
                </a>
              </li>
              {profile && (
                <li>
                  <a href={profile.href} download className={linkClasses}>
                    {t('companyProfile')}
                  </a>
                </li>
              )}
            </FooterColumn>
          </nav>
        </div>

        <FooterWordmark />

        <div className="border-border/60 flex flex-col items-center gap-4 border-t pt-6 text-center md:flex-row md:justify-between md:text-start">
          <div className="flex flex-col items-center gap-2 md:flex-row md:gap-6">
            <p className="text-muted text-sm">{t('copyright', { year })}</p>
            <nav aria-label={t('legalLabel')}>
              <ul className="flex flex-wrap items-center justify-center gap-6">
                {legalNavigation.map((item) => (
                  <li key={item.key}>
                    <Link href={item.href} className={linkClasses}>
                      {n(item.key)}
                    </Link>
                  </li>
                ))}
                {cookieConsentEnabled && (
                  <li>
                    <CookieSettingsButton className={linkClasses} />
                  </li>
                )}
              </ul>
            </nav>
          </div>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
