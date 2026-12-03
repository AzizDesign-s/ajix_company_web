import type { CSSProperties } from 'react';
import Image from 'next/image';
import { Quote } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { Reveal } from '@/components/shared/reveal';
import { SectionHeader } from '@/components/shared/sectionHeader';
import type { TrustContent } from '@/lib/content/trust';
import { ContentText } from '@/components/shared/contentText';

const TITLE_ID = 'home-trust-title';

// Trust proof (Sprints 28, 37): approved testimonials and client logos, or
// clearly labelled placeholders while none are approved. Placeholders never
// imitate real people or companies. Data is loaded by the page.
export function TrustSection({ trust }: { trust: TrustContent }) {
  const t = useTranslations('Trust');

  const hasTestimonials = trust.testimonials.length > 0 || trust.testimonialPlaceholders > 0;
  const hasLogos = trust.logos.length > 0 || trust.logoPlaceholders > 0;
  if (!hasTestimonials && !hasLogos) return null;

  return (
    <Section labelledBy={TITLE_ID}>
      <SectionHeader titleId={TITLE_ID} eyebrow={t('eyebrow')} title={t('title')} align="center" />

      {hasTestimonials && (
        <Reveal className="reveal-stagger mt-12 grid w-full gap-6 md:grid-cols-3">
          <ul className="contents">
            {trust.testimonials.map((item, index) => (
              <li key={item.id} style={{ '--i': index } as CSSProperties}>
                <figure className="border-border bg-card shadow-card flex h-full flex-col gap-4 rounded-2xl border p-6">
                  <Quote size={24} aria-hidden="true" className="text-eyebrow" />
                  <blockquote className="text-foreground leading-relaxed">
                    <ContentText>{item.quote}</ContentText>
                  </blockquote>
                  <figcaption className="mt-auto">
                    <p className="text-foreground text-sm font-semibold">
                      <ContentText>{item.personName}</ContentText>
                    </p>
                    {(item.personRole || item.companyName) && (
                      <p className="text-muted text-xs">
                        <ContentText>
                          {[item.personRole, item.companyName].filter(Boolean).join(', ')}
                        </ContentText>
                      </p>
                    )}
                  </figcaption>
                </figure>
              </li>
            ))}
            {Array.from({ length: trust.testimonialPlaceholders }, (_, index) => (
              <li key={`placeholder-${index}`} style={{ '--i': index } as CSSProperties}>
                <figure
                  data-placeholder="true"
                  className="border-border bg-card/60 flex h-full flex-col gap-4 rounded-2xl border border-dashed p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Quote size={24} aria-hidden="true" className="text-muted" />
                    <span className="border-warning/40 bg-warning/10 text-foreground rounded-full border px-3 py-1 text-xs font-medium">
                      {t('placeholderBadge')}
                    </span>
                  </div>
                  <p className="text-muted leading-relaxed">{t('placeholderQuote')}</p>
                  <figcaption className="mt-auto">
                    <p className="text-foreground text-sm font-semibold">{t('placeholderName')}</p>
                    <p className="text-muted text-xs">{t('placeholderRole')}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      {hasLogos && (
        <div className="mt-16 w-full">
          <h3 className="text-muted text-center text-xs font-semibold tracking-widest uppercase">
            {t('logosTitle')}
          </h3>
          <ul
            data-testid="client-logos"
            className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
          >
            {trust.logos.map((logo) => (
              <li
                key={logo.id}
                className="border-border bg-card flex h-20 items-center justify-center rounded-xl border p-4"
              >
                <Image
                  src={logo.src}
                  alt={logo.companyName}
                  width={logo.width}
                  height={logo.height}
                  unoptimized={logo.src.toLowerCase().endsWith('.svg')}
                  className="max-h-10 w-auto object-contain"
                />
              </li>
            ))}
            {Array.from({ length: trust.logoPlaceholders }, (_, index) => (
              <li
                key={`logo-placeholder-${index}`}
                data-placeholder="true"
                className="border-border text-muted flex h-20 items-center justify-center rounded-xl border border-dashed p-4 text-xs font-medium"
              >
                {t('logoPlaceholder')}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
