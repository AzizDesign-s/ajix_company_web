import type { Job, RichTextBlock } from '@/types/content';

// Vacancies in the CMS contract shape. Read only through
// src/lib/content/jobs.ts. Replaced by Sanity in Sprint 37.
// Sprint 29: both entries are SAMPLE vacancies (see
// src/content/careersPlaceholders.ts). Add real roles here once approved.

const UPDATED = '2026-11-29T00:00:00.000Z';

function heading(key: string, text: string): RichTextBlock {
  return {
    _type: 'block',
    _key: key,
    style: 'h3',
    children: [{ _type: 'span', _key: `${key}-s`, text }],
  };
}

function paragraph(key: string, text: string): RichTextBlock {
  return {
    _type: 'block',
    _key: key,
    style: 'normal',
    children: [{ _type: 'span', _key: `${key}-s`, text }],
  };
}

function bullet(key: string, text: string): RichTextBlock {
  return {
    _type: 'block',
    _key: key,
    style: 'normal',
    listItem: 'bullet',
    level: 1,
    children: [{ _type: 'span', _key: `${key}-s`, text }],
  };
}

export const jobs: readonly Job[] = [
  {
    _id: 'job-sample-ui-ux-designer',
    _type: 'job',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'sample-ui-ux-designer' },
    title: {
      en: 'Sample vacancy: UI/UX Designer',
      ar: 'وظيفة تجريبية: مصمم واجهات وتجربة المستخدم',
    },
    department: 'design',
    location: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    employmentType: 'fullTime',
    summary: {
      en: 'Sample vacancy used to preview the careers layout. Design clear, accessible and bilingual digital products.',
      ar: 'وظيفة تجريبية لمعاينة تصميم صفحة الوظائف. تصميم منتجات رقمية واضحة وسهلة الوصول وثنائية اللغة.',
    },
    body: {
      en: [
        heading('about', 'About the role'),
        paragraph(
          'about-p',
          'This is a sample vacancy used to preview the careers page. It is not a real opening.',
        ),
        heading('do', 'What you would do'),
        bullet(
          'do-1',
          'Design user flows, wireframes and high-fidelity interfaces for web and mobile products.',
        ),
        bullet(
          'do-2',
          'Work with developers to turn designs into accessible English and Arabic experiences.',
        ),
        bullet('do-3', 'Contribute to and maintain the design system.'),
        heading('bring', 'What you would bring'),
        bullet('bring-1', 'A portfolio showing product or website design work.'),
        bullet('bring-2', 'Experience with Figma and design systems.'),
        bullet('bring-3', 'An understanding of accessibility and right-to-left layouts.'),
      ],
      ar: [
        heading('about', 'عن الوظيفة'),
        paragraph('about-p', 'هذه وظيفة تجريبية لمعاينة صفحة الوظائف، وليست وظيفة شاغرة حقيقية.'),
        heading('do', 'ما ستقوم به'),
        bullet(
          'do-1',
          'تصميم مسارات المستخدم والنماذج الأولية والواجهات عالية الدقة لمنتجات الويب والجوال.',
        ),
        bullet(
          'do-2',
          'العمل مع المطورين لتحويل التصاميم إلى تجارب سهلة الوصول باللغتين العربية والإنجليزية.',
        ),
        bullet('do-3', 'المساهمة في نظام التصميم وصيانته.'),
        heading('bring', 'ما نبحث عنه'),
        bullet('bring-1', 'معرض أعمال يُظهر تصميم منتجات أو مواقع إلكترونية.'),
        bullet('bring-2', 'خبرة في Figma وأنظمة التصميم.'),
        bullet('bring-3', 'فهم لإمكانية الوصول والتصاميم من اليمين إلى اليسار.'),
      ],
    },
    status: 'open',
    publishedAt: '2026-11-29',
  },
  {
    _id: 'job-sample-frontend-developer',
    _type: 'job',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'sample-frontend-developer' },
    title: {
      en: 'Sample vacancy: Front-end Developer',
      ar: 'وظيفة تجريبية: مطوّر واجهات أمامية',
    },
    department: 'engineering',
    location: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    employmentType: 'fullTime',
    summary: {
      en: 'Closed sample vacancy used to preview how a closed position is shown.',
      ar: 'وظيفة تجريبية مغلقة لمعاينة طريقة عرض الوظائف المغلقة.',
    },
    body: {
      en: [
        heading('about', 'About the role'),
        paragraph(
          'about-p',
          'This is a closed sample vacancy used to preview the careers page. It is not a real opening.',
        ),
        heading('do', 'What you would do'),
        bullet('do-1', 'Build fast, accessible interfaces with Next.js and TypeScript.'),
        bullet('do-2', 'Implement bilingual, right-to-left ready layouts from design files.'),
      ],
      ar: [
        heading('about', 'عن الوظيفة'),
        paragraph(
          'about-p',
          'هذه وظيفة تجريبية مغلقة لمعاينة صفحة الوظائف، وليست وظيفة شاغرة حقيقية.',
        ),
        heading('do', 'ما ستقوم به'),
        bullet('do-1', 'بناء واجهات سريعة وسهلة الوصول باستخدام Next.js وTypeScript.'),
        bullet('do-2', 'تنفيذ تصاميم ثنائية اللغة تدعم الاتجاه من اليمين إلى اليسار.'),
      ],
    },
    status: 'closed',
    publishedAt: '2026-11-28',
  },
];
