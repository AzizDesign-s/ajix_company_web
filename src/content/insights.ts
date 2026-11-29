import type { Insight, RichTextBlock } from '@/types/content';

// Insights in the CMS contract shape. Only publicationApproved posts render.
// Read only through src/lib/content/insights.ts. Replaced by Sanity in
// Sprint 37. Sprint 31: all three entries are SAMPLE posts (see
// src/content/insightsPlaceholders.ts).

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

export const insights: readonly Insight[] = [
  {
    _id: 'insight-sample-bilingual-websites',
    _type: 'insight',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'sample-bilingual-websites' },
    title: {
      en: 'Sample article: Planning a bilingual English and Arabic website',
      ar: 'مقال تجريبي: التخطيط لموقع إلكتروني ثنائي اللغة بالعربية والإنجليزية',
    },
    excerpt: {
      en: 'Sample article used to preview the insights layout: what to plan before building a website in two languages.',
      ar: 'مقال تجريبي لمعاينة تصميم صفحة المقالات: ما الذي يجب التخطيط له قبل بناء موقع بلغتين.',
    },
    body: {
      en: [
        paragraph(
          'intro',
          'This is a sample article used to preview the insights page. It is not a published article.',
        ),
        heading('plan', 'Start with content, not layout'),
        paragraph(
          'plan-p',
          'A bilingual website works best when both languages are planned together, so every page has an equivalent in English and Arabic.',
        ),
        heading('check', 'What to check early'),
        bullet('check-1', 'Right-to-left layouts, icons and navigation order.'),
        bullet('check-2', 'Fonts that read well in both scripts.'),
        bullet('check-3', 'Dates, numbers and forms in each language.'),
      ],
      ar: [
        paragraph('intro', 'هذا مقال تجريبي لمعاينة صفحة المقالات، وليس مقالًا منشورًا.'),
        heading('plan', 'ابدأ بالمحتوى لا بالتصميم'),
        paragraph(
          'plan-p',
          'ينجح الموقع ثنائي اللغة عندما تُخطط اللغتان معًا، بحيث يكون لكل صفحة ما يقابلها بالعربية والإنجليزية.',
        ),
        heading('check', 'ما يجب التحقق منه مبكرًا'),
        bullet('check-1', 'التصاميم من اليمين إلى اليسار والأيقونات وترتيب التنقل.'),
        bullet('check-2', 'خطوط واضحة القراءة في اللغتين.'),
        bullet('check-3', 'التواريخ والأرقام والنماذج في كل لغة.'),
      ],
    },
    category: 'article',
    publicationApproved: true,
    publishedAt: '2026-11-29',
  },
  {
    _id: 'insight-sample-company-news',
    _type: 'insight',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'sample-company-news' },
    title: {
      en: 'Sample news: A new website for AjiX Technologies',
      ar: 'خبر تجريبي: موقع إلكتروني جديد لشركة AjiX Technologies',
    },
    excerpt: {
      en: 'Sample news post used to preview how company news is shown.',
      ar: 'خبر تجريبي لمعاينة طريقة عرض أخبار الشركة.',
    },
    body: {
      en: [
        paragraph(
          'intro',
          'This is a sample news post used to preview the insights page. It is not a published announcement.',
        ),
        heading('what', 'What is new'),
        paragraph(
          'what-p',
          'News posts share company updates such as new services, events or milestones.',
        ),
      ],
      ar: [
        paragraph('intro', 'هذا خبر تجريبي لمعاينة صفحة المقالات، وليس إعلانًا منشورًا.'),
        heading('what', 'ما الجديد'),
        paragraph(
          'what-p',
          'تشارك الأخبار مستجدات الشركة مثل الخدمات الجديدة أو الفعاليات أو الإنجازات.',
        ),
      ],
    },
    category: 'news',
    publicationApproved: true,
    publishedAt: '2026-11-28',
  },
  {
    _id: 'insight-sample-product-update',
    _type: 'insight',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'sample-product-update' },
    title: {
      en: 'Sample product update: CRM and HRMS in development',
      ar: 'تحديث منتج تجريبي: برنامجا إدارة العملاء والموارد البشرية قيد التطوير',
    },
    excerpt: {
      en: 'Sample product update used to preview how release notes are shown.',
      ar: 'تحديث منتج تجريبي لمعاينة طريقة عرض ملاحظات الإصدار.',
    },
    body: {
      en: [
        paragraph(
          'intro',
          'This is a sample product update used to preview the insights page. It is not a published release note.',
        ),
        heading('status', 'Current status'),
        bullet('status-1', 'CRM Software: in development, preview demos available.'),
        bullet('status-2', 'HRMS Software: in development, preview demos available.'),
      ],
      ar: [
        paragraph(
          'intro',
          'هذا تحديث منتج تجريبي لمعاينة صفحة المقالات، وليس ملاحظة إصدار منشورة.',
        ),
        heading('status', 'الحالة الحالية'),
        bullet('status-1', 'برنامج إدارة علاقات العملاء: قيد التطوير، والعروض التجريبية متاحة.'),
        bullet('status-2', 'برنامج إدارة الموارد البشرية: قيد التطوير، والعروض التجريبية متاحة.'),
      ],
    },
    category: 'productUpdate',
    publicationApproved: true,
    publishedAt: '2026-11-27',
  },
];
