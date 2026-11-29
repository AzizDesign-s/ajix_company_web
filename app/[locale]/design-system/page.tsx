import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { Breadcrumbs } from '@/components/shared/breadcrumbs';
import { ContactCta } from '@/components/shared/contactCta';
import { GlowBadge } from '@/components/shared/glowBadge';
import { GradientText } from '@/components/shared/gradientText';
import { SpotlightCard } from '@/components/shared/spotlightCard';
import { ThemeSegmented } from '@/components/theme/themeSegmented';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { describedBy, Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { StatCard } from '@/components/ui/statCard';
import { Textarea } from '@/components/ui/textarea';
import { staticRoutes } from '@/config/routes';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { rtlMirror } from '@/lib/utils/direction';
import { DialogDemo } from '../_preview/dialogDemo';
import { FormattingDemo } from '../_preview/formattingDemo';

type DesignSystemPageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: DesignSystemPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'DesignSystem' });
  return {
    title: t('metaTitle'),
    // Internal component preview: never indexed, removed at launch.
    robots: { index: false, follow: false },
  };
}

// Token names are technical identifiers and are shown untranslated.
const SWATCHES = [
  { name: 'background', className: 'bg-background' },
  { name: 'card', className: 'bg-card' },
  { name: 'border', className: 'bg-border' },
  { name: 'foreground', className: 'bg-foreground' },
  { name: 'muted', className: 'bg-muted' },
  { name: 'primary', className: 'bg-primary' },
  { name: 'cyan', className: 'bg-cyan' },
  { name: 'violet', className: 'bg-violet' },
  { name: 'purple', className: 'bg-purple' },
  { name: 'gradient-primary', className: 'bg-gradient-primary' },
] as const;

// Internal design-system / component preview (moved from the homepage in
// Sprint 13). Not linked anywhere; delete with app/[locale]/_preview in
// Sprint 44.
export default async function DesignSystemPage({ params }: DesignSystemPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('Foundation');
  const p = await getTranslations('Preview');
  const n = await getTranslations('Navigation');
  const m = await getTranslations('MegaMenu');

  const serviceOptions = [
    { value: 'custom-software', label: p('serviceCustomSoftware') },
    { value: 'custom-websites', label: p('serviceWebsites') },
    { value: 'digital-marketing', label: p('serviceMarketing') },
    { value: 'graphic-design', label: p('serviceDesign') },
  ];

  return (
    <main id="main-content">
      <Section className="min-h-dvh justify-center gap-12 pt-32">
        <div className="flex max-w-2xl flex-col items-center gap-4 text-center">
          <p
            data-testid="eyebrow"
            className="text-eyebrow text-xs font-semibold tracking-widest uppercase"
          >
            {t('eyebrow')}
          </p>
          <h1 className="font-heading text-foreground text-4xl font-bold md:text-6xl">
            {t.rich('title', {
              highlight: (chunks) => <GradientText>{chunks}</GradientText>,
            })}
          </h1>
          <p className="text-muted text-base leading-relaxed">{t('description')}</p>
        </div>

        <div className="grid w-full max-w-4xl gap-6 md:grid-cols-2">
          <Card className="gap-4">
            <h2 className="font-heading text-2xl font-semibold">{t('tokensTitle')}</h2>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {SWATCHES.map((swatch) => (
                <li key={swatch.name} className="flex flex-col gap-2">
                  <span
                    aria-hidden="true"
                    className={`border-border block h-12 w-full rounded-md border ${swatch.className}`}
                  />
                  <span className="text-muted text-xs break-all">{swatch.name}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="bg-gradient-surface gap-4">
            <h2 className="font-heading text-2xl font-semibold">{t('surfaceTitle')}</h2>
            <p className="text-muted text-sm leading-relaxed">{t('surfaceText')}</p>
            <span
              aria-hidden="true"
              className="bg-gradient-primary shadow-glow-blue mt-auto block h-2 w-full rounded-full"
            />
          </Card>
        </div>
      </Section>

      <Section className="gap-10 pt-0">
        <div className="flex flex-col items-center gap-4 text-center">
          <GlowBadge>{p('badge')}</GlowBadge>
          <h2 className="font-heading text-3xl font-semibold md:text-4xl">{p('title')}</h2>
        </div>

        <div className="flex w-full max-w-4xl flex-col gap-4">
          <h3 className="font-heading text-xl font-semibold">{p('breadcrumbsTitle')}</h3>
          <Breadcrumbs
            items={[
              { label: n('services'), href: staticRoutes.services },
              { label: m('items.customSoftware.title') },
            ]}
          />
        </div>

        <div className="flex w-full max-w-4xl flex-col gap-4">
          <h3 className="font-heading text-xl font-semibold">{p('formattingTitle')}</h3>
          <FormattingDemo />
        </div>

        <div className="flex w-full max-w-4xl flex-col gap-4">
          <h3 className="font-heading text-xl font-semibold">{p('themeTitle')}</h3>
          <ThemeSegmented className="w-full max-w-sm" />
        </div>

        <div className="flex w-full max-w-4xl flex-col gap-4">
          <h3 className="font-heading text-xl font-semibold">{p('buttonsTitle')}</h3>
          <div className="flex flex-wrap items-center gap-4">
            <Button
              variant="gradient"
              icon={<ArrowUpRight size={16} aria-hidden="true" className={rtlMirror} />}
            >
              {p('getQuote')}
            </Button>
            <Button variant="surface">{p('bookAppointment')}</Button>
            <Button variant="primary" size="md">
              {p('requestDemo')}
            </Button>
            <DialogDemo
              openLabel={p('dialogOpen')}
              title={p('dialogTitle')}
              body={p('dialogBody')}
            />
          </div>
        </div>

        <div className="grid w-full max-w-4xl gap-6 md:grid-cols-2">
          <SpotlightCard>
            <h3 className="font-heading text-xl font-semibold">{p('cardTitle')}</h3>
            <p className="text-muted mt-3 text-sm leading-relaxed">{p('cardText')}</p>
          </SpotlightCard>
          <div className="flex items-center justify-center">
            <StatCard value="00" label={p('statLabel')} />
          </div>
        </div>

        <Card className="w-full max-w-4xl gap-6">
          <h3 className="font-heading text-xl font-semibold">{p('formTitle')}</h3>
          <fieldset className="grid gap-6 md:grid-cols-2">
            <legend className="text-muted mb-4 text-sm">{p('formLegend')}</legend>

            <Field id="preview-name" label={p('nameLabel')} required>
              <Input id="preview-name" name="name" autoComplete="name" required />
            </Field>

            <Field
              id="preview-email"
              label={p('emailLabel')}
              hint={p('emailHint')}
              error={p('emailError')}
              required
            >
              <Input
                id="preview-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-invalid="true"
                aria-describedby={describedBy('preview-email', true, true)}
                defaultValue="name@"
              />
            </Field>

            <Field id="preview-service" label={p('serviceLabel')}>
              <Select
                id="preview-service"
                name="service"
                options={serviceOptions}
                placeholder={p('servicePlaceholder')}
                defaultValue=""
              />
            </Field>

            <Field id="preview-message" label={p('messageLabel')}>
              <Textarea id="preview-message" name="message" />
            </Field>

            <Checkbox
              id="preview-consent"
              name="consent"
              label={p('consentLabel')}
              className="md:col-span-2"
              required
            />
          </fieldset>
        </Card>

        <div className="flex w-full max-w-4xl flex-col gap-4">
          <h3 className="font-heading text-xl font-semibold">{p('feedbackTitle')}</h3>
          <Alert tone="success">{p('successMessage')}</Alert>
          <Alert tone="error">{p('errorMessage')}</Alert>
        </div>
      </Section>

      <ContactCta />
    </main>
  );
}
