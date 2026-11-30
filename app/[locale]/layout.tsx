import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import '../globals.css';
import '../locale.css';
import '../chrome.css';
import { Footer } from '@/components/layout/footer';
import { Navbar } from '@/components/layout/navbar';
import { SkipLink } from '@/components/shared/skipLink';
import { fontVariables } from '@/config/fonts';
import { siteConfig } from '@/config/site';
import { getDirection } from '@/i18n/direction';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { routing } from '@/i18n/routing';
import { themeInitScript } from '@/lib/theme/theme';
import { WhatsAppButton } from '@/components/shared/whatsAppButton';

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
    // Pre-launch: nothing is indexable until the launch sprint approves it.
    robots: {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = await resolveLocale(params);

  // Enables static rendering for every page under this layout.
  setRequestLocale(locale);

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
        <NextIntlClientProvider>
          <Navbar />
          {children}
          <Footer />
          <WhatsAppButton />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
