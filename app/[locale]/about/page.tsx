import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import {
  Eye,
  Handshake,
  Languages,
  MapPin,
  MessageSquareText,
  Package,
  ShieldCheck,
  Sparkles,
  Target,
  Download,
} from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/section';
import { ProcessSection } from '@/components/sections/home/processSection';
import { ContactCta } from '@/components/shared/contactCta';
import { PageHeader } from '@/components/shared/pageHeader';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { SpotlightCard } from '@/components/shared/spotlightCard';
import { staticRoutes } from '@/config/routes';
import { resolveLocale, type LocaleParams } from '@/i18n/params';
import { getLeadership } from '@/lib/content/team';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { Button } from '@/components/ui/button';
import { getCompanyProfile } from '@/lib/content/downloads';
import { ContentText } from '@/components/shared/contentText';

type AboutPageProps = {
  params: LocaleParams;
};

// Approved company values (Sprint 25).
const VALUES = [
  { key: 'clarity', icon: MessageSquareText },
  { key: 'craft', icon: Sparkles },
  { key: 'partnership', icon: Handshake },
  { key: 'responsibility', icon: ShieldCheck },
] as const;

// Verified facts only (no address, licence or figures).
const FACTS = [
  { key: 'location', icon: MapPin },
  { key: 'languages', icon: Languages },
  { key: 'products', icon: Package },
] as const;

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: 'About' });
  return buildPageMetadata({
    locale,
    path: staticRoutes.about,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function AboutPage({ params }: AboutPageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('About');
  const n = await getTranslations('Navigation');
  const leadership = await getLeadership(locale);
  const profile = await getCompanyProfile(locale);

  return (
    <main id="main-content">
      <PageHeader
        breadcrumbs={[{ label: n('about') }]}
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        actions={
          profile ? (
            <Button
              variant="surface"
              size="md"
              href={profile.href}
              download
              icon={<Download size={16} aria-hidden="true" />}
            >
              {t('downloadProfile')}
            </Button>
          ) : undefined
        }
        note={profile?.isPlaceholder ? t('profilePlaceholder') : undefined}
      />

      <Section labelledBy="about-story-title" className="items-stretch pt-0">
        <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:items-start">
          <div className="flex flex-col gap-8">
            <SectionHeader titleId="about-story-title" title={t('storyTitle')} />
            <div className="flex max-w-3xl flex-col gap-4">
              <p className="text-foreground/80 leading-relaxed">{t('story.p1')}</p>
              <p className="text-foreground/80 leading-relaxed">{t('story.p2')}</p>
              <p className="text-foreground/80 leading-relaxed">{t('story.p3')}</p>
            </div>
          </div>

          <aside
            aria-labelledby="about-facts-title"
            className="border-border bg-card shadow-card flex flex-col gap-5 rounded-2xl border p-6"
          >
            <h3
              id="about-facts-title"
              className="font-heading text-foreground text-xl font-semibold"
            >
              {t('facts.label')}
            </h3>
            <ul className="flex flex-col gap-4">
              {FACTS.map((fact) => {
                const Icon = fact.icon;
                return (
                  <li key={fact.key} className="flex items-center gap-3">
                    <span className="border-border bg-background text-eyebrow flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="text-foreground text-sm">{t(`facts.${fact.key}`)}</span>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </Section>

      <Section labelledBy="about-purpose-title">
        <h2 id="about-purpose-title" className="sr-only">
          {t('purposeTitle')}
        </h2>
        <Reveal className="reveal-stagger grid w-full gap-6 md:grid-cols-2">
          <div className="h-full" style={{ '--i': 0 } as CSSProperties}>
            <SpotlightCard className="p-8">
              <span className="bg-gradient-secondary shadow-glow-blue mb-6 flex h-14 w-14 items-center justify-center rounded-2xl">
                <Eye size={24} aria-hidden="true" className="text-on-accent" />
              </span>
              <h3 className="font-heading text-foreground text-2xl font-semibold">
                {t('visionTitle')}
              </h3>
              <p className="text-foreground/80 mt-3 leading-relaxed">{t('vision')}</p>
            </SpotlightCard>
          </div>
          <div className="h-full" style={{ '--i': 1 } as CSSProperties}>
            <SpotlightCard className="p-8">
              <span className="bg-gradient-secondary shadow-glow-blue mb-6 flex h-14 w-14 items-center justify-center rounded-2xl">
                <Target size={24} aria-hidden="true" className="text-on-accent" />
              </span>
              <h3 className="font-heading text-foreground text-2xl font-semibold">
                {t('missionTitle')}
              </h3>
              <p className="text-foreground/80 mt-3 leading-relaxed">{t('mission')}</p>
            </SpotlightCard>
          </div>
        </Reveal>
      </Section>

      <Section labelledBy="about-values-title">
        <SectionHeader titleId="about-values-title" title={t('valuesTitle')} align="center" />
        <Reveal className="reveal-stagger mt-12 grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value, index) => {
            const Icon = value.icon;
            return (
              <div key={value.key} className="h-full" style={{ '--i': index } as CSSProperties}>
                <SpotlightCard className="p-6">
                  <span className="border-border bg-background text-eyebrow mb-5 flex h-12 w-12 items-center justify-center rounded-xl border">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-foreground text-lg font-semibold">
                    {t(`values.${value.key}.title`)}
                  </h3>
                  <p className="text-foreground/70 mt-2 text-sm leading-relaxed">
                    {t(`values.${value.key}.description`)}
                  </p>
                </SpotlightCard>
              </div>
            );
          })}
        </Reveal>
      </Section>

      {leadership.length > 0 && (
        <Section labelledBy="about-leadership-title">
          <SectionHeader
            titleId="about-leadership-title"
            title={t('leadershipTitle')}
            align="center"
          />
          <ul className="mt-12 flex flex-wrap justify-center gap-8">
            {leadership.map((member) => (
              <li
                key={member.id}
                className="border-border bg-card shadow-card flex w-72 flex-col items-center gap-4 rounded-2xl border p-6 text-center"
              >
                {member.photo && (
                  <div className="bg-gradient-primary rounded-full p-1">
                    <Image
                      src={member.photo.src}
                      alt={member.photo.alt}
                      width={member.photo.width}
                      height={member.photo.height}
                      sizes="160px"
                      className="h-40 w-40 rounded-full object-cover"
                    />
                  </div>
                )}
                <div>
                  <h3
                    lang={member.nameLang}
                    className="font-heading text-foreground text-xl font-semibold"
                  >
                    {member.name}
                  </h3>
                  <p className="text-muted mt-1 text-sm">
                    <ContentText>{member.role}</ContentText>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <ProcessSection />
      <ContactCta />
    </main>
  );
}
