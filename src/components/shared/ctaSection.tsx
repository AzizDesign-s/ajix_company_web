import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Section } from '@/components/layout/section';
import { PulsingRings } from '@/components/shared/pulsingRings';
import { SectionHeader } from '@/components/shared/sectionHeader';
import { Button } from '@/components/ui/button';
import { CenterGlow } from '@/components/ui/centerGlow';
import { cn } from '@/lib/utils/cn';
import { rtlMirror } from '@/lib/utils/direction';

interface CtaAction {
  label: string;
  href: string;
}

interface CTASectionProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  /** Gradient button — Get a Quote by convention (src/config/cta.ts). */
  primary: CtaAction;
  /** Surface button — Book Appointment or Request a Demo. */
  secondary?: CtaAction;
  className?: string;
}

// Generic call-to-action band (reference design). Pages supply their own
// copy and links; ContactCta provides the standard site-wide version.
export function CTASection({
  eyebrow,
  title,
  description,
  primary,
  secondary,
  className,
}: CTASectionProps) {
  return (
    <Section className={cn('relative overflow-hidden', className)}>
      <CenterGlow />
      <PulsingRings />

      <div className="relative z-10 flex flex-col items-center text-center">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} align="center" />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button
            variant="gradient"
            size="md"
            href={primary.href}
            icon={<ArrowUpRight size={16} aria-hidden="true" className={rtlMirror} />}
          >
            {primary.label}
          </Button>
          {secondary && (
            <Button variant="surface" size="md" href={secondary.href}>
              {secondary.label}
            </Button>
          )}
        </div>
      </div>
    </Section>
  );
}
