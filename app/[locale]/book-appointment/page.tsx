import type { Metadata } from 'next';
import { Clock, Globe, Languages } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { BookingScheduler } from '@/components/sections/booking/bookingScheduler';
import { PageHeader } from '@/components/shared/pageHeader';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  BOOKING_DURATION_MINUTES,
  getBookingUrl,
  isBookingTopic,
  topicForProduct,
  type BookingTopic,
} from '@/config/booking';
import { productSlugs } from '@/config/catalog';
import { quoteLinkFor } from '@/config/cta';
import { staticRoutes } from '@/config/routes';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { buildPageMetadata } from '@/lib/seo/metadata';

type QueryValue = string | string[] | undefined;

type BookingPageProps = {
  params: LocaleParams;
  searchParams: Promise<{ topic?: QueryValue; product?: QueryValue }>;
};

const first = (value: QueryValue) => (Array.isArray(value) ? value[0] : value);

export async function generateMetadata({
  params,
}: Pick<BookingPageProps, 'params'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'BookingPage' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.bookAppointment,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

// Book appointment (Sprint 35). ?product=<slug> preselects that product's
// preview demo; ?topic=<topic> selects a topic directly. Falls back to the
// contact form when no Calendly link is configured.
export default async function BookingPage({ params, searchParams }: BookingPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('BookingPage');
  const n = await getTranslations('Navigation');
  const query = await searchParams;

  const topicParam = first(query.topic);
  const initialTopic: BookingTopic = isBookingTopic(topicParam)
    ? topicParam
    : (topicForProduct(first(query.product)) ?? 'consultation');

  const fallbackHrefs: Record<BookingTopic, string> = {
    consultation: quoteLinkFor(),
    crmDemo: quoteLinkFor({ product: productSlugs.crm }),
    hrmsDemo: quoteLinkFor({ product: productSlugs.hrms }),
  };
  const baseUrl = getBookingUrl();

  const details = [
    {
      key: 'duration',
      Icon: Clock,
      label: t('durationLabel'),
      value: t('duration', { minutes: BOOKING_DURATION_MINUTES }),
    },
    { key: 'timezone', Icon: Globe, label: t('timezoneLabel'), value: t('timezone') },
    { key: 'language', Icon: Languages, label: t('languageLabel'), value: t('language') },
  ];

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('bookAppointment') }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
      />

      <Section labelledBy="booking-scheduler-title" className="items-stretch pt-0">
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-start">
          {baseUrl ? (
            <BookingScheduler
              baseUrl={baseUrl}
              initialTopic={initialTopic}
              fallbackHrefs={fallbackHrefs}
            />
          ) : (
            <div className="border-border bg-card flex flex-col gap-5 rounded-2xl border p-8">
              <h2
                id="booking-scheduler-title"
                className="font-heading text-foreground text-2xl font-semibold"
              >
                {t('unavailableTitle')}
              </h2>
              <Alert>{t('unavailableText')}</Alert>
              <div>
                <Button variant="gradient" size="md" href={fallbackHrefs[initialTopic]}>
                  {t('unavailableCta')}
                </Button>
              </div>
            </div>
          )}

          <aside
            aria-labelledby="booking-details-title"
            className="border-border bg-card shadow-card flex flex-col gap-6 rounded-2xl border p-6"
          >
            <h2
              id="booking-details-title"
              className="font-heading text-foreground text-xl font-semibold"
            >
              {t('detailsTitle')}
            </h2>
            <dl className="flex flex-col gap-5 text-sm">
              {details.map(({ key, Icon, label, value }) => (
                <div key={key} className="relative ps-7.5">
                  <dt className="text-muted text-xs font-semibold tracking-widest uppercase">
                    <Icon
                      size={18}
                      aria-hidden="true"
                      className="text-eyebrow absolute start-0 top-0.5"
                    />
                    {label}
                  </dt>
                  <dd className="text-foreground mt-1">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </Section>
    </main>
  );
}
