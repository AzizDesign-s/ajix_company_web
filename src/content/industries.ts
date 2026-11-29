import type { Industry, LocalizedRichText, RichTextBlock } from '@/types/content';

// Local industry content in the CMS contract shape (src/types/content.ts).
// Read only through src/lib/content/industries.ts; replaced by Sanity in
// Sprint 37. Overviews and related offerings approved by the owner
// (Sprint 27). Related case studies are derived from case studies tagged
// with the industry (relatedCaseStudies stays empty). Arabic is a draft.

const UPDATED = '2026-11-29T00:00:00.000Z';

function rich(prefix: string, en: string, ar: string): LocalizedRichText {
  const block = (locale: string, text: string): RichTextBlock[] => [
    {
      _type: 'block',
      _key: `${prefix}-${locale}-0`,
      style: 'normal',
      markDefs: [],
      children: [{ _type: 'span', _key: `${prefix}-${locale}-0-s`, text, marks: [] }],
    },
  ];
  return { en: block('en', en), ar: block('ar', ar) };
}

export const industryContent: readonly Industry[] = [
  {
    _id: 'industry-automotive',
    _type: 'industry',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'automotive' },
    title: { en: 'Automotive', ar: 'السيارات' },
    summary: {
      en: 'Dealerships, rentals and automotive service businesses.',
      ar: 'وكالات السيارات وشركات التأجير وخدمات السيارات.',
    },
    body: rich(
      'industry-automotive',
      'Dealerships, rental companies and automotive service businesses manage leads, inventory, bookings and customer follow-up every day. We build software and digital channels that bring this work together.',
      'تتعامل وكالات السيارات وشركات التأجير وخدمات السيارات يوميًا مع العملاء المحتملين والمخزون والحجوزات ومتابعة العملاء. نطوّر برمجيات وقنوات رقمية تجمع هذا العمل معًا.',
    ),
    relatedProducts: [{ _ref: 'product-crm' }],
    relatedServices: [
      { _ref: 'service-custom-software' },
      { _ref: 'service-custom-websites' },
      { _ref: 'service-digital-marketing' },
    ],
    relatedCaseStudies: [],
  },
  {
    _id: 'industry-real-estate',
    _type: 'industry',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'real-estate' },
    title: { en: 'Real Estate & Property', ar: 'العقارات' },
    summary: {
      en: 'Developers, brokers and property management companies.',
      ar: 'المطورون والوسطاء وشركات إدارة العقارات.',
    },
    body: rich(
      'industry-real-estate',
      'Developers, brokers and property managers need to present properties clearly and respond to enquiries quickly. We help with the websites, systems and campaigns behind that.',
      'يحتاج المطورون والوسطاء ومديرو العقارات إلى عرض العقارات بوضوح والرد على الاستفسارات بسرعة. نساعدك في المواقع الإلكترونية والأنظمة والحملات التي تدعم ذلك.',
    ),
    relatedProducts: [{ _ref: 'product-crm' }],
    relatedServices: [
      { _ref: 'service-custom-websites' },
      { _ref: 'service-digital-marketing' },
      { _ref: 'service-graphic-design' },
    ],
    relatedCaseStudies: [],
  },
  {
    _id: 'industry-hospitality',
    _type: 'industry',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'hospitality' },
    title: { en: 'Hospitality', ar: 'الضيافة' },
    summary: {
      en: 'Hotels, restaurants and tourism businesses.',
      ar: 'الفنادق والمطاعم وشركات السياحة.',
    },
    body: rich(
      'industry-hospitality',
      'Hotels, restaurants and tourism businesses depend on smooth guest experiences and well-run teams. We design and build the digital tools that support both.',
      'تعتمد الفنادق والمطاعم وشركات السياحة على تجارب ضيوف سلسة وفرق عمل منظمة. نصمّم ونطوّر الأدوات الرقمية التي تدعم الأمرين.',
    ),
    relatedProducts: [{ _ref: 'product-hrms' }],
    relatedServices: [
      { _ref: 'service-custom-software' },
      { _ref: 'service-custom-websites' },
      { _ref: 'service-digital-marketing' },
    ],
    relatedCaseStudies: [],
  },
  {
    _id: 'industry-retail',
    _type: 'industry',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'retail' },
    title: { en: 'Retail', ar: 'التجزئة' },
    summary: {
      en: 'Retail stores and multi-branch retail businesses.',
      ar: 'متاجر التجزئة والشركات متعددة الفروع.',
    },
    body: rich(
      'industry-retail',
      'Retail and multi-branch businesses need a consistent customer experience and efficient operations across locations. We build software and digital channels that keep branches connected.',
      'تحتاج متاجر التجزئة والشركات متعددة الفروع إلى تجربة عملاء متسقة وعمليات فعّالة في جميع الفروع. نطوّر برمجيات وقنوات رقمية تُبقي الفروع مترابطة.',
    ),
    relatedProducts: [{ _ref: 'product-crm' }, { _ref: 'product-hrms' }],
    relatedServices: [{ _ref: 'service-custom-software' }, { _ref: 'service-digital-marketing' }],
    relatedCaseStudies: [],
  },
  {
    _id: 'industry-interior-design',
    _type: 'industry',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'interior-design' },
    title: { en: 'Interior Design', ar: 'التصميم الداخلي' },
    summary: {
      en: 'Interior design and fit-out companies.',
      ar: 'شركات التصميم الداخلي والتجهيز.',
    },
    body: rich(
      'industry-interior-design',
      'Interior design and fit-out companies win work through strong visuals and well-managed client relationships. We help present your projects and keep track of every lead.',
      'تكسب شركات التصميم الداخلي والتجهيز المشاريع من خلال عرض مرئي قوي وإدارة جيدة لعلاقات العملاء. نساعدك في عرض مشاريعك ومتابعة كل عميل محتمل.',
    ),
    relatedProducts: [{ _ref: 'product-crm' }],
    relatedServices: [
      { _ref: 'service-custom-websites' },
      { _ref: 'service-graphic-design' },
      { _ref: 'service-digital-marketing' },
    ],
    relatedCaseStudies: [],
  },
];
