import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import '../globals.css';
import '../locale.css';
import '../chrome.css';
import { AnalyticsTools } from '@/components/analytics/analyticsTools';
import { CookieConsent } from '@/components/consent/cookieConsent';
import { Footer } from '@/components/layout/footer';
import { Navbar } from '@/components/layout/navbar';
import { SkipLink } from '@/components/shared/skipLink';
import { WhatsAppButton } from '@/components/shared/whatsAppButton';
import { cookieConsentEnabled } from '@/config/consent';
import { fontVariables } from '@/config/fonts';
import { siteConfig } from '@/config/site';
import { pickClientMessages } from '@/i18n/clientMessages';
import { getDirection } from '@/i18n/direction';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { routing } from '@/i18n/routing';
import { getCompanyProfile } from '@/lib/content/downloads';
import { indexingEnabled } from '@/lib/seo/indexing';
import { themeInitScript } from '@/lib/theme/theme';

type LocaleLayoutProps = {
  children: ReactNode;
  params: LocaleParams;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Mobile browser chrome follows the device theme.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfbfd' },
    { media: '(prefers-color-scheme: dark)', color: '#01040e' },
  ],
};

export async function generateMetadata({
  params,
}: Omit<LocaleLayoutProps, 'children'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'Metadata' });

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: t('title'),
      template: `%s | ${t('title')}`,
    },
    description: t('description'),
    // Nothing is indexable until SITE_INDEXING=true is set at launch. Pages
    // that must never be indexed set their own robots value.
    robots: {
      index: indexingEnabled,
      follow: indexingEnabled,
      googleBot: {
        index: indexingEnabled,
        follow: indexingEnabled,
      },
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = await resolveLocale(params);

  // Enables static rendering for every page under this layout.
  setRequestLocale(locale);

  const companyProfile = await getCompanyProfile(locale);
  const clientMessages = pickClientMessages(await getMessages());

  return (
    // suppressHydrationWarning: the init script sets data-theme and
    // color-scheme on <html> before React hydrates.
    <html
      lang={locale}
      dir={getDirection(locale)}
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        <script id="theme-init" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-background text-foreground font-body antialiased">
        <SkipLink />
        <NextIntlClientProvider messages={clientMessages}>
          {/* Before the page content, so keyboard users reach it early. */}
          {cookieConsentEnabled && <CookieConsent />}
          {cookieConsentEnabled && <AnalyticsTools />}
          <Navbar />
          {children}
          <Footer companyProfile={companyProfile} />
          <WhatsAppButton />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
