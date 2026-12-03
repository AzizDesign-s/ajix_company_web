import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { ContactForm } from '@/components/sections/contact/contactForm';
import { PageHeader } from '@/components/shared/pageHeader';
import { staticRoutes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { isLeadIntent, type LeadIntent } from '@/lib/contact/leadRules';
import { getAllProducts } from '@/lib/content/products';
import { getAllServices } from '@/lib/content/services';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { getWhatsAppNumber, whatsAppLink } from '@/config/whatsapp';

type QueryValue = string | string[] | undefined;

type ContactPageProps = {
  params: LocaleParams;
  searchParams: Promise<{ intent?: QueryValue; service?: QueryValue; product?: QueryValue }>;
};

const first = (value: QueryValue) => (Array.isArray(value) ? value[0] : value);

export async function generateMetadata({
  params,
}: Pick<ContactPageProps, 'params'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'ContactPage' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.contact,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

const linkClasses =
  'text-eyebrow focus-visible:ring-ring rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none';

// Contact page (Sprint 33). ?service=<slug> preselects a quote for that
// service, ?product=<slug> a product enquiry, ?intent=<intent> an intent.
export default async function ContactPage({ params, searchParams }: ContactPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('ContactPage');
  const n = await getTranslations('Navigation');
  const query = await searchParams;

  const services = await getAllServices(locale);
  const products = await getAllProducts(locale);
  const serviceParam = first(query.service);
  const productParam = first(query.product);
  const intentParam = first(query.intent);

  const initialService = services.some((service) => service.slug === serviceParam)
    ? serviceParam
    : undefined;
  const initialProduct = products.some((product) => product.slug === productParam)
    ? productParam
    : undefined;
  const initialIntent: LeadIntent = isLeadIntent(intentParam)
    ? intentParam
    : initialProduct
      ? 'product'
      : 'quote';

  const w = await getTranslations('WhatsApp');
  const whatsAppNumber = getWhatsAppNumber();

  const details = [
    {
      key: 'email',
      Icon: Mail,
      label: t('emailLabel'),
      value: (
        <a href={`mailto:${siteConfig.contactEmail}`} dir="ltr" className={linkClasses}>
          {siteConfig.contactEmail}
        </a>
      ),
    },
    ...(whatsAppNumber
      ? [
          {
            key: 'whatsapp',
            Icon: MessageCircle,
            label: w('contactLabel'),
            value: (
              <a
                href={whatsAppLink(whatsAppNumber, w('prefill'))}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClasses}
              >
                {w('contactLink')}
              </a>
            ),
          },
        ]
      : []),
    { key: 'reply', Icon: Clock, label: t('replyLabel'), value: t('replyTime') },
    { key: 'area', Icon: MapPin, label: t('areaLabel'), value: t('area') },
  ];

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('contact') }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
      />

      <Section labelledBy="contact-form-title" className="items-stretch pt-0">
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:items-start">
          <ContactForm
            initialIntent={initialIntent}
            initialService={initialService}
            initialProduct={initialProduct}
            serviceOptions={services.map((service) => ({
              value: service.slug,
              label: service.title,
            }))}
            productOptions={products.map((product) => ({
              value: product.slug,
              label: product.name,
            }))}
          />

          <aside
            aria-labelledby="contact-direct-title"
            className="border-border bg-card shadow-card flex flex-col gap-6 rounded-2xl border p-6"
          >
            <h2
              id="contact-direct-title"
              className="font-heading text-foreground text-xl font-semibold"
            >
              {t('directTitle')}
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
            <p className="text-muted border-border border-t pt-5 text-sm">
              {t('careersNote')}{' '}
              <Link href={staticRoutes.careers} className={linkClasses}>
                {t('careersLink')}
              </Link>
            </p>
          </aside>
        </div>
      </Section>
    </main>
  );
}
