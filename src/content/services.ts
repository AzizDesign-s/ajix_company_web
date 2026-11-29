import type {
  FaqItem,
  LocalizedRichText,
  LocalizedString,
  RichTextBlock,
  Service,
} from '@/types/content';

// Local service content in the CMS contract shape (src/types/content.ts).
// Replaced by Sanity queries in Sprint 37; nothing outside
// src/lib/content/services.ts may import this file.
// English content approved by the owner (Sprints 18–19). Arabic text is a
// draft until approved (translation.ar = 'draft').

const UPDATED = '2026-11-29T00:00:00.000Z';

// ── Helpers that build Portable Text–compatible blocks ──────────────────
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

function list(items: readonly (readonly [string, string])[]): LocalizedString[] {
  return items.map(([en, ar]) => ({ en, ar }));
}

function faq(
  id: string,
  question: readonly [string, string],
  answer: readonly [string, string],
): FaqItem {
  return {
    _id: id,
    _type: 'faq',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    question: { en: question[0], ar: question[1] },
    answer: rich(id, [answer[0]], [answer[1]]),
  };
}

// ── FAQs ─────────────────────────────────────────────────────────────────
export const serviceFaqs: readonly FaqItem[] = [
  faq(
    'faq-software-timeline',
    ['How long does a custom software project take?', 'كم يستغرق مشروع البرمجيات المخصصة؟'],
    [
      'It depends on scope. After the discovery workshop we share a plan with milestones and timelines.',
      'يعتمد ذلك على نطاق المشروع. بعد ورشة الاستكشاف نشارك خطة تتضمن المراحل والجداول الزمنية.',
    ],
  ),
  faq(
    'faq-software-integrations',
    [
      'Can you integrate with the systems we already use?',
      'هل يمكنكم الربط مع الأنظمة التي نستخدمها؟',
    ],
    [
      'Yes, where those systems allow access, for example through an API.',
      'نعم، عندما تتيح تلك الأنظمة الوصول، مثلًا عبر واجهة برمجة التطبيقات (API).',
    ],
  ),
  faq(
    'faq-software-support',
    ['Do you provide support after launch?', 'هل تقدّمون الدعم بعد الإطلاق؟'],
    [
      'Yes. We offer ongoing support and improvements after launch.',
      'نعم. نقدّم دعمًا وتحسينات مستمرة بعد الإطلاق.',
    ],
  ),
  faq(
    'faq-websites-bilingual',
    [
      'Can you build our website in English and Arabic?',
      'هل يمكنكم بناء موقعنا بالعربية والإنجليزية؟',
    ],
    [
      'Yes. We build bilingual websites with full right-to-left support for Arabic.',
      'نعم. نبني مواقع ثنائية اللغة مع دعم كامل للكتابة من اليمين إلى اليسار للعربية.',
    ],
  ),
  faq(
    'faq-websites-cms',
    ['Will we be able to update the website ourselves?', 'هل سنتمكن من تحديث الموقع بأنفسنا؟'],
    [
      'Yes. We set up a content management system and show your team how to use it.',
      'نعم. نُعدّ نظامًا لإدارة المحتوى ونوضّح لفريقك كيفية استخدامه.',
    ],
  ),
  faq(
    'faq-websites-timeline',
    ['How long does a website project take?', 'كم يستغرق مشروع الموقع الإلكتروني؟'],
    [
      'It depends on the number of pages and features. We confirm the timeline after the discovery stage.',
      'يعتمد ذلك على عدد الصفحات والميزات. نؤكد الجدول الزمني بعد مرحلة الاستكشاف.',
    ],
  ),
  faq(
    'faq-uiux-redesign',
    ['Can you redesign an existing product?', 'هل يمكنكم إعادة تصميم منتج قائم؟'],
    [
      'Yes. We review your current product, identify usability issues and design improvements.',
      'نعم. نراجع منتجك الحالي، ونحدد مشكلات الاستخدام، ونصمّم التحسينات.',
    ],
  ),
  faq(
    'faq-uiux-platforms',
    ['Do you design for both web and mobile?', 'هل تصمّمون للويب والجوال؟'],
    [
      'Yes. We design responsive web interfaces and mobile app screens.',
      'نعم. نصمّم واجهات ويب متجاوبة وشاشات تطبيقات الجوال.',
    ],
  ),
  faq(
    'faq-uiux-build',
    ['Can your team also build the designs?', 'هل يمكن لفريقكم تطوير التصاميم أيضًا؟'],
    [
      'Yes. Our development team can build what we design through our custom software and website services.',
      'نعم. يمكن لفريق التطوير لدينا تنفيذ ما نصمّمه من خلال خدمتي البرمجيات المخصصة والمواقع الإلكترونية.',
    ],
  ),
  faq(
    'faq-marketing-channels',
    ['Which channels do you work with?', 'ما القنوات التي تعملون عليها؟'],
    [
      'Search engines, social media platforms and email, chosen to fit your audience and goals.',
      'محركات البحث ومنصات التواصل الاجتماعي والبريد الإلكتروني، ونختارها بما يناسب جمهورك وأهدافك.',
    ],
  ),
  faq(
    'faq-marketing-reporting',
    ['How do you report results?', 'كيف تقدّمون تقارير النتائج؟'],
    [
      'We share regular reports showing campaign performance and the next actions we recommend.',
      'نشارك تقارير منتظمة توضّح أداء الحملات والخطوات التالية التي نوصي بها.',
    ],
  ),
  faq(
    'faq-marketing-content',
    ['Can you create the campaign content as well?', 'هل يمكنكم إعداد محتوى الحملات أيضًا؟'],
    [
      'Yes. Our design team creates the visuals and copy for your campaigns.',
      'نعم. يُعدّ فريق التصميم لدينا التصاميم والنصوص لحملاتك.',
    ],
  ),
  faq(
    'faq-design-guidelines',
    [
      'Can you work with our existing brand guidelines?',
      'هل يمكنكم العمل وفق دليل الهوية الحالي لدينا؟',
    ],
    [
      'Yes. We design to your existing guidelines, or help you create them if you do not have any.',
      'نعم. نصمّم وفق دليلك الحالي، أو نساعدك في إعداده إن لم يكن لديك واحد.',
    ],
  ),
  faq(
    'faq-design-files',
    ['What files do we receive?', 'ما الملفات التي نستلمها؟'],
    [
      'Final files prepared for their use, such as print-ready PDFs and web-ready images.',
      'ملفات نهائية مُعدّة لاستخدامها، مثل ملفات PDF جاهزة للطباعة وصور مناسبة للويب.',
    ],
  ),
  faq(
    'faq-design-arabic',
    ['Do you design in Arabic as well?', 'هل تصمّمون بالعربية أيضًا؟'],
    ['Yes. We design materials in English and Arabic.', 'نعم. نصمّم المواد بالعربية والإنجليزية.'],
  ),
];

// ── Services ─────────────────────────────────────────────────────────────
export const services: readonly Service[] = [
  {
    _id: 'service-custom-software',
    _type: 'service',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'custom-software-development' },
    order: 1,
    title: { en: 'Custom Software Development', ar: 'تطوير البرمجيات المخصصة' },
    summary: {
      en: 'Software built around your business processes.',
      ar: 'برمجيات مبنية حول إجراءات عملك.',
    },
    body: rich(
      'service-custom-software-body',
      [
        'We design and build software around the way your business works, from internal tools and customer portals to integrations between the systems you already use.',
        'Every project starts with understanding your processes and goals, and ends with software your team can rely on and grow with.',
      ],
      [
        'نصمّم ونطوّر برمجيات تناسب طريقة عمل شركتك، من الأدوات الداخلية وبوابات العملاء إلى ربط الأنظمة التي تستخدمها بالفعل.',
        'يبدأ كل مشروع بفهم إجراءاتك وأهدافك، وينتهي ببرمجيات يمكن لفريقك الاعتماد عليها والنمو معها.',
      ],
    ),
    deliverables: list([
      ['Requirements analysis and solution design', 'تحليل المتطلبات وتصميم الحل'],
      [
        'UI/UX design for the interfaces your team and customers use',
        'تصميم تجربة وواجهة المستخدم للواجهات التي يستخدمها فريقك وعملاؤك',
      ],
      ['Web application development', 'تطوير تطبيقات الويب'],
      [
        'Integrations with your existing systems and APIs',
        'الربط مع أنظمتك الحالية وواجهات البرمجة (API)',
      ],
      ['Testing and quality assurance', 'الاختبار وضمان الجودة'],
      ['Deployment, documentation and handover', 'النشر والتوثيق والتسليم'],
      ['Post-launch support and improvements', 'الدعم والتحسينات بعد الإطلاق'],
    ]),
    processSteps: list([
      ['Workshop to map your processes and requirements', 'ورشة عمل لرسم إجراءاتك ومتطلباتك'],
      ['Solution design, prototypes and project plan', 'تصميم الحل والنماذج الأولية وخطة المشروع'],
      ['Iterative development with regular demos', 'تطوير تدريجي مع عروض منتظمة'],
      ['Testing, launch and handover', 'الاختبار والإطلاق والتسليم'],
      ['Ongoing support and improvements', 'دعم وتحسينات مستمرة'],
    ]),
    faqs: [
      { _ref: 'faq-software-timeline' },
      { _ref: 'faq-software-integrations' },
      { _ref: 'faq-software-support' },
    ],
    relatedCaseStudies: [],
  },
  {
    _id: 'service-custom-websites',
    _type: 'service',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'custom-website-solutions' },
    order: 2,
    title: { en: 'Custom Website Solutions', ar: 'حلول المواقع الإلكترونية المخصصة' },
    summary: {
      en: 'Corporate websites designed and developed for your brand.',
      ar: 'مواقع إلكترونية للشركات مصممة ومطوّرة لعلامتك التجارية.',
    },
    body: rich(
      'service-custom-websites-body',
      [
        'We design and develop corporate websites that present your brand clearly and turn visitors into enquiries.',
        'Sites are responsive, accessible and can be delivered in English and Arabic with full right-to-left support.',
      ],
      [
        'نصمّم ونطوّر مواقع إلكترونية للشركات تعرض علامتك التجارية بوضوح وتحوّل الزوار إلى استفسارات.',
        'مواقع متجاوبة وسهلة الوصول، ويمكن تقديمها بالعربية والإنجليزية مع دعم كامل للكتابة من اليمين إلى اليسار.',
      ],
    ),
    deliverables: list([
      ['Website strategy and sitemap', 'استراتيجية الموقع وخريطته'],
      [
        'UI/UX and visual design aligned with your brand',
        'تصميم تجربة المستخدم والتصميم المرئي بما يتوافق مع علامتك التجارية',
      ],
      [
        'Responsive development for mobile, tablet and desktop',
        'تطوير متجاوب للجوال والأجهزة اللوحية وأجهزة الكمبيوتر',
      ],
      [
        'English and Arabic versions with right-to-left support',
        'نسختان بالعربية والإنجليزية مع دعم الكتابة من اليمين إلى اليسار',
      ],
      [
        'Content management so your team can update pages',
        'نظام لإدارة المحتوى ليتمكن فريقك من تحديث الصفحات',
      ],
      [
        'SEO foundations: metadata, sitemap and performance',
        'أساسيات تحسين محركات البحث: البيانات الوصفية وخريطة الموقع والأداء',
      ],
      ['Launch and handover', 'الإطلاق والتسليم'],
    ]),
    processSteps: list([
      ['Discovery and sitemap', 'الاستكشاف وخريطة الموقع'],
      ['Design of key pages', 'تصميم الصفحات الرئيسية'],
      ['Development and content setup', 'التطوير وإعداد المحتوى'],
      ['Testing across devices and languages', 'الاختبار على مختلف الأجهزة واللغات'],
      ['Launch, training and support', 'الإطلاق والتدريب والدعم'],
    ]),
    faqs: [
      { _ref: 'faq-websites-bilingual' },
      { _ref: 'faq-websites-cms' },
      { _ref: 'faq-websites-timeline' },
    ],
    relatedCaseStudies: [],
  },
  {
    _id: 'service-ui-ux-design',
    _type: 'service',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'ui-ux-product-design' },
    order: 3,
    title: { en: 'UI/UX & Product Design', ar: 'تصميم تجربة وواجهة المستخدم والمنتجات' },
    summary: {
      en: 'User research, interface design and design systems for digital products.',
      ar: 'أبحاث المستخدمين وتصميم الواجهات وأنظمة التصميم للمنتجات الرقمية.',
    },
    body: rich(
      'service-ui-ux-design-body',
      [
        'We design digital products and interfaces that are clear, consistent and easy to use, for your customers and your team.',
        'Our design work is grounded in research and testing, and handed over as ready-to-build designs and design systems.',
      ],
      [
        'نصمّم منتجات وواجهات رقمية واضحة ومتّسقة وسهلة الاستخدام لعملائك وفريقك.',
        'يستند عملنا التصميمي إلى البحث والاختبار، ونسلّمه تصاميم وأنظمة تصميم جاهزة للتطوير.',
      ],
    ),
    deliverables: list([
      ['User research and stakeholder interviews', 'أبحاث المستخدمين ومقابلات أصحاب المصلحة'],
      ['User journeys and information architecture', 'رحلات المستخدم وهيكلة المعلومات'],
      ['Wireframes and interactive prototypes', 'الإطارات الأولية والنماذج التفاعلية'],
      ['UI design for web and mobile', 'تصميم الواجهات للويب والجوال'],
      ['Design systems and component libraries', 'أنظمة التصميم ومكتبات المكونات'],
      ['Usability testing', 'اختبار قابلية الاستخدام'],
      ['Developer-ready design handoff', 'تسليم تصاميم جاهزة للمطورين'],
    ]),
    processSteps: list([
      ['Research and discovery', 'البحث والاستكشاف'],
      ['Information architecture and user flows', 'هيكلة المعلومات ومسارات المستخدم'],
      ['Wireframes and prototypes', 'الإطارات الأولية والنماذج'],
      ['Visual design and testing', 'التصميم المرئي والاختبار'],
      ['Design system and developer handoff', 'نظام التصميم والتسليم للمطورين'],
    ]),
    faqs: [
      { _ref: 'faq-uiux-redesign' },
      { _ref: 'faq-uiux-platforms' },
      { _ref: 'faq-uiux-build' },
    ],
    relatedCaseStudies: [],
  },
  {
    _id: 'service-digital-marketing',
    _type: 'service',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'digital-marketing' },
    order: 4,
    title: { en: 'Digital Marketing', ar: 'التسويق الرقمي' },
    summary: {
      en: 'Digital campaigns to grow your reach and enquiries.',
      ar: 'حملات رقمية لتوسيع انتشارك وزيادة الاستفسارات.',
    },
    body: rich(
      'service-digital-marketing-body',
      [
        'We plan and run digital marketing that helps the right businesses find you and get in touch.',
        'Campaigns are built around your goals, measured regularly and adjusted based on what the results show.',
      ],
      [
        'نخطط وننفّذ تسويقًا رقميًا يساعد الشركات المناسبة على العثور عليك والتواصل معك.',
        'تُبنى الحملات حول أهدافك، وتُقاس نتائجها بانتظام، وتُعدَّل وفق ما تُظهره النتائج.',
      ],
    ),
    deliverables: list([
      ['Marketing strategy and channel plan', 'استراتيجية التسويق وخطة القنوات'],
      ['Search engine optimisation (SEO)', 'تحسين محركات البحث (SEO)'],
      [
        'Paid search and social media advertising',
        'الإعلانات المدفوعة على محركات البحث ووسائل التواصل الاجتماعي',
      ],
      ['Social media content and management', 'إنشاء محتوى وسائل التواصل الاجتماعي وإدارتها'],
      ['Landing pages for campaigns', 'صفحات هبوط للحملات'],
      ['Email marketing', 'التسويق عبر البريد الإلكتروني'],
      ['Regular reporting on results', 'تقارير منتظمة عن النتائج'],
    ]),
    processSteps: list([
      ['Review of your business, audience and goals', 'مراجعة نشاطك التجاري وجمهورك وأهدافك'],
      ['Channel strategy and campaign plan', 'استراتيجية القنوات وخطة الحملة'],
      ['Content and campaign setup', 'إعداد المحتوى والحملة'],
      ['Launch and monitoring', 'الإطلاق والمتابعة'],
      ['Monthly reporting and optimisation', 'تقارير شهرية وتحسين مستمر'],
    ]),
    faqs: [
      { _ref: 'faq-marketing-channels' },
      { _ref: 'faq-marketing-reporting' },
      { _ref: 'faq-marketing-content' },
    ],
    relatedCaseStudies: [],
  },
  {
    _id: 'service-graphic-design',
    _type: 'service',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'corporate-graphic-design' },
    order: 5,
    title: { en: 'Corporate Graphic Design', ar: 'التصميم الجرافيكي للشركات' },
    summary: {
      en: 'Brand and marketing visuals for your company.',
      ar: 'تصاميم للعلامة التجارية والتسويق لشركتك.',
    },
    body: rich(
      'service-graphic-design-body',
      [
        'We create corporate visuals that keep your brand consistent across print, digital and social channels.',
        'From brand identity to everyday marketing materials, our designers work to your brand guidelines or help you create them.',
      ],
      [
        'نصمّم مواد مرئية للشركات تحافظ على اتساق علامتك التجارية في المطبوعات والقنوات الرقمية ووسائل التواصل الاجتماعي.',
        'من هوية العلامة التجارية إلى المواد التسويقية اليومية، يعمل مصممونا وفق إرشادات علامتك التجارية أو يساعدونك في إعدادها.',
      ],
    ),
    deliverables: list([
      ['Logo and brand identity design', 'تصميم الشعار والهوية البصرية'],
      ['Brand guidelines', 'دليل الهوية البصرية'],
      ['Company profiles and brochures', 'الملفات التعريفية للشركات والكتيبات'],
      ['Social media graphics', 'تصاميم وسائل التواصل الاجتماعي'],
      ['Presentation design', 'تصميم العروض التقديمية'],
      [
        'Print materials such as business cards and stationery',
        'المطبوعات مثل بطاقات العمل والقرطاسية',
      ],
      ['Advertising and campaign visuals', 'تصاميم الإعلانات والحملات'],
    ]),
    processSteps: list([
      ['Brief and brand review', 'الموجز ومراجعة العلامة التجارية'],
      ['Concepts and creative direction', 'الأفكار الأولية والتوجه الإبداعي'],
      ['Design and revisions', 'التصميم والتعديلات'],
      ['Final files for print and digital', 'الملفات النهائية للطباعة والاستخدام الرقمي'],
      ['Ongoing design support', 'دعم تصميمي مستمر'],
    ]),
    faqs: [
      { _ref: 'faq-design-guidelines' },
      { _ref: 'faq-design-files' },
      { _ref: 'faq-design-arabic' },
    ],
    relatedCaseStudies: [],
  },
];
