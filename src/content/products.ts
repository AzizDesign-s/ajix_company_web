import type { LocalizedRichText, Product, RichTextBlock } from '@/types/content';

// Local product content in the CMS contract shape (src/types/content.ts).
// Replaced by Sanity queries in Sprint 37; read only through
// src/lib/content/products.ts.
// Status confirmed by the owner (Sprint 21): both products in development,
// preview demos allowed. CRM content confirmed in Sprint 22, HRMS content in
// Sprint 23 (all listed modules work in the current build). Arabic is a draft.
//
// Screenshots: add REAL images only (private data removed) to
// public/images/products/<slug>/ and list them in `screenshots`, e.g.
// { assetRef: '/images/products/crm/pipeline.webp', alt: { en, ar },
//   width: 1600, height: 1000 }, then set the placeholder count to 0 in
// src/content/productMedia.ts.

const UPDATED = '2026-11-29T00:00:00.000Z';

function blocks(prefix: string, paragraphs: readonly string[]): RichTextBlock[] {
  return paragraphs.map((text, index) => ({
    _type: 'block',
    _key: `${prefix}-${index}`,
    style: 'normal',
    markDefs: [],
    children: [{ _type: 'span', _key: `${prefix}-${index}-s`, text, marks: [] }],
  }));
}

function rich(prefix: string, en: readonly string[], ar: readonly string[]): LocalizedRichText {
  return { en: blocks(`${prefix}-en`, en), ar: blocks(`${prefix}-ar`, ar) };
}

export const products: readonly Product[] = [
  {
    _id: 'product-crm',
    _type: 'product',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'crm' },
    order: 1,
    name: { en: 'CRM Software', ar: 'برنامج إدارة علاقات العملاء (CRM)' },
    tagline: {
      en: 'Customer relationship management software.',
      ar: 'برنامج لإدارة علاقات العملاء.',
    },
    summary: {
      en: 'Customer relationship management software developed by AjiX Technologies.',
      ar: 'برنامج لإدارة علاقات العملاء من تطوير AjiX Technologies.',
    },
    bestFor: {
      en: 'Sales and customer-facing teams',
      ar: 'فرق المبيعات والفرق التي تتعامل مع العملاء',
    },
    helpsYou: { en: 'Win and follow up on customers', ar: 'كسب العملاء ومتابعتهم' },
    brochure: { _ref: 'download-crm-brochure' },
    body: rich(
      'product-crm-body',
      [
        'Our CRM brings your leads, customers and sales activity together in one place, so your team can follow up on time and see where every opportunity stands.',
        'It is being developed by the AjiX Technologies team with English and Arabic in mind, for businesses in the UAE.',
      ],
      [
        'يجمع نظام إدارة علاقات العملاء لدينا العملاء المحتملين والعملاء ونشاط المبيعات في مكان واحد، ليتمكن فريقك من المتابعة في الوقت المناسب ومعرفة وضع كل فرصة.',
        'يطوّره فريق AjiX Technologies مع مراعاة اللغتين العربية والإنجليزية، للشركات في دولة الإمارات.',
      ],
    ),
    status: 'development',
    demoEligible: true,
    modules: [
      {
        _key: 'leads',
        name: { en: 'Leads & contacts', ar: 'العملاء المحتملون وجهات الاتصال' },
        description: {
          en: 'Capture leads and manage contacts and companies in one place.',
          ar: 'اجمع العملاء المحتملين وأدر جهات الاتصال والشركات في مكان واحد.',
        },
        available: true,
      },
      {
        _key: 'pipeline',
        name: { en: 'Sales pipeline & deals', ar: 'مسار المبيعات والصفقات' },
        description: {
          en: 'Track opportunities through stages from first contact to closed deal.',
          ar: 'تابع الفرص عبر المراحل من أول تواصل حتى إتمام الصفقة.',
        },
        available: true,
      },
      {
        _key: 'tasks',
        name: { en: 'Tasks, activities & reminders', ar: 'المهام والأنشطة والتذكيرات' },
        description: {
          en: 'Schedule follow-ups, log calls and meetings, and get reminders.',
          ar: 'جدولة المتابعات وتسجيل المكالمات والاجتماعات وتلقي التذكيرات.',
        },
        available: true,
      },
      {
        _key: 'reports',
        name: { en: 'Reports & dashboards', ar: 'التقارير ولوحات المعلومات' },
        description: {
          en: 'See pipeline, activity and team performance at a glance.',
          ar: 'اطّلع على مسار المبيعات والنشاط وأداء الفريق بنظرة واحدة.',
        },
        available: true,
      },
    ],
    screenshots: [],
    faqs: [],
  },
  {
    _id: 'product-hrms',
    _type: 'product',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'hrms' },
    order: 2,
    name: { en: 'HRMS Software', ar: 'برنامج إدارة الموارد البشرية (HRMS)' },
    tagline: {
      en: 'Human resource management software.',
      ar: 'برنامج لإدارة الموارد البشرية.',
    },
    summary: {
      en: 'Human resource management software developed by AjiX Technologies.',
      ar: 'برنامج لإدارة الموارد البشرية من تطوير AjiX Technologies.',
    },
    bestFor: { en: 'HR teams and people managers', ar: 'فرق الموارد البشرية ومديرو الفرق' },
    helpsYou: { en: 'Manage employees and HR tasks', ar: 'إدارة الموظفين ومهام الموارد البشرية' },
    brochure: { _ref: 'download-hrms-brochure' },
    body: rich(
      'product-hrms-body',
      [
        'Our HRMS keeps your employee information and everyday HR tasks in one place, so your team spends less time on paperwork and more time on people.',
        'It is being developed by the AjiX Technologies team with English and Arabic in mind, for businesses in the UAE.',
      ],
      [
        'يحفظ نظام إدارة الموارد البشرية لدينا بيانات موظفيك ومهام الموارد البشرية اليومية في مكان واحد، ليقضي فريقك وقتًا أقل في الأعمال الورقية ووقتًا أكثر مع الأشخاص.',
        'يطوّره فريق AjiX Technologies مع مراعاة اللغتين العربية والإنجليزية، للشركات في دولة الإمارات.',
      ],
    ),
    status: 'development',
    demoEligible: true,
    modules: [
      {
        _key: 'employees',
        name: { en: 'Employee records', ar: 'سجلات الموظفين' },
        description: {
          en: 'Central employee profiles, documents and organisation structure.',
          ar: 'ملفات موظفين مركزية والمستندات والهيكل التنظيمي.',
        },
        available: true,
      },
      {
        _key: 'attendance',
        name: { en: 'Attendance & time', ar: 'الحضور والوقت' },
        description: {
          en: 'Track attendance, working hours and shifts.',
          ar: 'تتبّع الحضور وساعات العمل والمناوبات.',
        },
        available: true,
      },
      {
        _key: 'leave',
        name: { en: 'Leave management', ar: 'إدارة الإجازات' },
        description: {
          en: 'Leave requests, approvals and balances.',
          ar: 'طلبات الإجازات والموافقات والأرصدة.',
        },
        available: true,
      },
      {
        _key: 'payroll',
        name: { en: 'Payroll', ar: 'الرواتب' },
        description: {
          en: 'Calculate salaries, allowances and deductions and produce payslips.',
          ar: 'احتساب الرواتب والبدلات والخصومات وإصدار كشوف الرواتب.',
        },
        available: true,
      },
    ],
    screenshots: [],
    faqs: [],
  },
];
