import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { ProductStatusBadge } from '@/components/shared/productStatusBadge';
import { ctaLinks } from '@/config/cta';
import { staticRoutes } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getAllProducts, type ProductView } from '@/lib/content/products';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { ContentText } from '@/components/shared/contentText';

type ComparePageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: ComparePageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'ProductCompare' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.productCompare,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

const cellClasses = 'border-border border-t px-5 py-4 align-top';
const linkClasses =
  'text-eyebrow focus-visible:ring-ring rounded-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none';

// "Which product fits your team?" (approved Sprint 24): compares fit, not a
// misleading score, using verified product data only.
export default async function ComparePage({ params }: ComparePageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('ProductCompare');
  const n = await getTranslations('Navigation');
  const products = await getAllProducts(locale);

  const demoLabel = (product: ProductView) => {
    if (product.demoCta === 'requestPreviewDemo') return t('demoPreview');
    if (product.demoCta === 'requestDemo') return t('demoFull');
    return t('demoNone');
  };

  const rows: { key: string; label: string; render: (product: ProductView) => ReactNode }[] = [
    {
      key: 'bestFor',
      label: t('rows.bestFor'),
      render: (product) => <ContentText>{product.bestFor ?? '—'}</ContentText>,
    },
    {
      key: 'helpsYou',
      label: t('rows.helpsYou'),
      render: (product) => <ContentText>{product.helpsYou ?? '—'}</ContentText>,
    },
    {
      key: 'modules',
      label: t('rows.modules'),
      render: (product) => (
        <ul className="flex flex-col gap-1">
          {product.modules.map((module) => (
            <li key={module.key}>
              <ContentText>{module.name}</ContentText>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: 'status',
      label: t('rows.status'),
      render: (product) => <ProductStatusBadge status={product.status} />,
    },
    { key: 'demo', label: t('rows.demo'), render: demoLabel },
    {
      key: 'explore',
      label: t('rows.details'),
      render: (product) => (
        <Link href={product.href} className={linkClasses}>
          {t('explore', { product: product.name })}
        </Link>
      ),
    },
  ];

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[
          { label: n('products'), href: staticRoutes.products },
          { label: t('breadcrumb') },
        ]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        englishOnly={products.some((item) => Boolean(item.lang))}
        description={t('description')}
      />

      <Section labelledBy="compare-table-title" className="items-stretch pt-0">
        <h2 id="compare-table-title" className="sr-only">
          {t('tableTitle')}
        </h2>
        <div
          role="region"
          aria-labelledby="compare-table-title"
          tabIndex={0}
          className="border-border bg-card focus-visible:ring-ring overflow-x-auto rounded-2xl border focus-visible:ring-2 focus-visible:outline-none"
        >
          <table className="w-full min-w-160 text-start text-sm">
            <caption className="sr-only">{t('tableCaption')}</caption>
            <thead>
              <tr>
                <th scope="col" className="text-muted px-5 py-4 text-start font-medium">
                  <span className="sr-only">{t('rowHeader')}</span>
                </th>
                {products.map((product) => (
                  <th
                    key={product.slug}
                    scope="col"
                    className="font-heading text-foreground px-5 py-4 text-start text-lg font-semibold"
                  >
                    <ContentText>{product.name}</ContentText>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row" className={`${cellClasses} text-muted text-start font-medium`}>
                    {row.label}
                  </th>
                  {products.map((product) => (
                    <td key={product.slug} className={`${cellClasses} text-foreground`}>
                      {row.render(product)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-muted mt-6 text-sm">
          {t.rich('note', {
            booking: (chunks) => (
              <Link href={ctaLinks.bookAppointment} className={linkClasses}>
                {chunks}
              </Link>
            ),
          })}
        </p>
      </Section>

      <ContactCta />
    </main>
  );
}
