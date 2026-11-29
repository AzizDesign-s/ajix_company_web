import type { ComponentType } from 'react';
import { useTranslations } from 'next-intl';
import { Section } from '@/components/layout/section';
import { LeaveDemo } from '@/components/sections/products/demos/leaveDemo';
import { PipelineDemo } from '@/components/sections/products/demos/pipelineDemo';
import { SectionHeader } from '@/components/shared/sectionHeader';

// Synthetic illustration per product (Sprint 24). Products without an
// entry show no demo section.
const DEMOS: Readonly<Record<string, ComponentType>> = {
  crm: PipelineDemo,
  hrms: LeaveDemo,
};

const TITLE_ID = 'product-demo-title';

export function ProductDemoSection({ slug }: { slug: string }) {
  const t = useTranslations('ProductDetail');
  const Demo = DEMOS[slug];
  if (!Demo) return null;

  return (
    <Section labelledBy={TITLE_ID} className="items-stretch">
      <SectionHeader titleId={TITLE_ID} title={t('demoTitle')} description={t('demoDescription')} />
      <div className="mt-10 w-full">
        <Demo />
      </div>
    </Section>
  );
}
