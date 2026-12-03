import type { LegalPage, RichTextBlock } from '@/types/content';

// DRAFT legal texts (Sprint 40), based on what the website really does. They
// are NOT reviewed by a lawyer. The site shows them with a draft notice and
// noindex until the matching Sanity document has a review date. A document in
// Sanity always replaces the draft of the same kind.

const UPDATED = '2026-12-03T00:00:00.000Z';
const EMAIL = 'hello@ajixtech.com';

type Line = readonly ['heading' | 'text' | 'item', string];

// Builds rich text blocks; the contact email becomes a link.
function blocks(lines: readonly Line[]): RichTextBlock[] {
  return lines.map(([kind, text], index) => {
    const key = `b${index + 1}`;
    return {
      _type: 'block',
      _key: key,
      style: kind === 'heading' ? 'h3' : 'normal',
      ...(kind === 'item' ? { listItem: 'bullet', level: 1 } : {}),
      markDefs: text.includes(EMAIL)
        ? [{ _type: 'link', _key: 'email', href: `mailto:${EMAIL}` }]
        : [],
      children: text
        .split(/(hello@ajixtech\.com)/)
        .filter((part) => part !== '')
        .map((part, partIndex) => ({
          _type: 'span',
          _key: `${key}-${partIndex + 1}`,
          text: part,
          marks: part === EMAIL ? ['email'] : [],
        })),
    };
  });
}

const privacyEnglish = blocks([
  ['heading', 'Who we are'],
  [
    'text',
    'This policy explains how AjiX Technologies ("we") handles personal data collected through this website. We serve businesses in the United Arab Emirates. For any question about your data, write to hello@ajixtech.com.',
  ],
  ['heading', 'The data you give us'],
  [
    'item',
    'Enquiries: your name, email address and message. Depending on the type of enquiry, also your phone number, company, website and project details such as service, product, budget, timeline, team size or type of partnership.',
  ],
  [
    'item',
    'Job applications: your name, email address, location, experience, notice period and resume. A phone number, a profile link and a cover note are optional.',
  ],
  [
    'item',
    'Bookings: the details you enter in the Calendly scheduler, which Calendly collects for us.',
  ],
  ['item', 'Messages you choose to send us by email or WhatsApp.'],
  ['item', 'A record of your consent: the date and the version of the wording you agreed to.'],
  [
    'text',
    'Please do not send sensitive information, such as health or payment details, through the forms.',
  ],
  ['heading', 'Data collected automatically'],
  [
    'text',
    'When you submit a form, we use your IP address to prevent abuse. We store it only as a coded value and only for a short time. A security check by Cloudflare may also look at technical information about your browser. The company that hosts this website may keep technical logs.',
  ],
  [
    'text',
    'We use analytics and advertising tools only if you allow them in the cookie settings. You can change your choice at any time with the link at the bottom of every page.',
  ],
  [
    'item',
    'Analytics: Google Analytics and Microsoft Clarity show us which pages are visited, the approximate location and device of visitors, and what they click. Clarity can also replay a visit. What you type is hidden, and so is everything inside our enquiry and job application forms. Clarity also receives page addresses, including words you search for on this website.',
  ],
  [
    'item',
    'Campaign links: if you allow analytics, arrive from a campaign link and send an enquiry, we save the source, medium and name of the campaign with it.',
  ],
  [
    'item',
    'Advertising: Meta Pixel tells Meta which pages you visit and that an enquiry of a certain type was sent, so that we can measure our adverts. Meta may connect this with your Meta account. We do not send Meta your name, contact details or message.',
  ],
  ['heading', 'Why we use your data'],
  ['item', 'To answer your enquiry and prepare a quote.'],
  ['item', 'To assess your job application.'],
  ['item', 'To arrange a consultation or a product demo.'],
  ['item', 'To keep the website secure and prevent spam.'],
  [
    'item',
    'If you allow it, to understand how the website is used and to measure our advertising.',
  ],
  ['item', 'To meet our legal obligations.'],
  [
    'text',
    'When you submit a form, we ask for your consent. You can withdraw it at any time. We do not sell your data, and we do not add you to a marketing list without your separate permission.',
  ],
  ['heading', 'Who processes data for us'],
  ['item', 'Supabase stores enquiries, applications and resumes in a private database.'],
  ['item', 'Resend sends our notification and confirmation emails.'],
  ['item', 'Cloudflare provides the security check on our forms.'],
  ['item', 'Calendly manages bookings.'],
  ['item', 'WhatsApp, owned by Meta, handles your messages if you contact us there.'],
  [
    'item',
    'Sanity stores the public content of this website. Files such as brochures may load from its servers.',
  ],
  ['item', 'A hosting company runs this website.'],
  [
    'item',
    'Google, Microsoft and Meta process analytics and advertising data, only if you allow it.',
  ],
  [
    'text',
    'These companies may process data on servers outside the United Arab Emirates. We share only what each service needs. We may also share data when the law requires it.',
  ],
  ['heading', 'How long we keep it'],
  ['item', 'Enquiries: the website deletes them after 12 months.'],
  ['item', 'Job applications and resumes: the website deletes them after 6 months.'],
  [
    'item',
    'Backups: we keep encrypted copies for up to 30 days, so data deleted from the website may remain in them during that time.',
  ],
  [
    'item',
    'Email and WhatsApp conversations: for as long as we need them to handle your request and any work that follows.',
  ],
  ['heading', 'Cookies and browser storage'],
  ['item', 'A cookie remembers your language.'],
  ['item', 'Browser storage remembers your light or dark theme and your cookie choice.'],
  [
    'item',
    'If you allow analytics, Google Analytics sets cookies that start with _ga, and Microsoft Clarity sets _clck and _clsk. Browser storage remembers the campaign link until you close the tab.',
  ],
  ['item', 'If you allow advertising, Meta Pixel sets the cookies _fbp and _fbc.'],
  [
    'item',
    'If you withdraw your permission, we delete these cookies from this website. Google, Microsoft and Meta may also set cookies on their own domains, which you can delete in your browser.',
  ],
  ['item', 'The security check on our forms may use browser storage to work.'],
  [
    'item',
    'Calendly loads only after you choose to open the scheduler. It may then set its own cookies.',
  ],
  ['heading', 'Your rights'],
  [
    'text',
    'Under the laws that apply to you, including UAE Federal Decree-Law No. 45 of 2021 on the Protection of Personal Data where it applies, you may have the right to:',
  ],
  ['item', 'see the data we hold about you and receive a copy;'],
  ['item', 'correct or delete it;'],
  ['item', 'limit or object to how we use it;'],
  ['item', 'withdraw your consent;'],
  ['item', 'complain to the competent data protection authority.'],
  [
    'text',
    'To make a request, write to hello@ajixtech.com. We may ask you to confirm your identity first.',
  ],
  ['heading', 'Security'],
  [
    'text',
    'Enquiries and applications are kept in private storage that visitors cannot access, and resumes are never attached to emails. No online service is completely secure, so we cannot promise absolute security.',
  ],
  ['heading', 'Children'],
  ['text', 'This website is for businesses and job applicants. It is not intended for children.'],
  ['heading', 'Changes to this policy'],
  [
    'text',
    'We publish changes on this page. The date at the top shows when the reviewed version takes effect.',
  ],
]);

const privacyArabic = blocks([
  ['heading', 'من نحن'],
  [
    'text',
    'توضح هذه السياسة كيف تتعامل AjiX Technologies ("نحن") مع البيانات الشخصية التي تُجمع من خلال هذا الموقع. نخدم الشركات في دولة الإمارات العربية المتحدة. لأي سؤال عن بياناتك، راسلنا على hello@ajixtech.com.',
  ],
  ['heading', 'البيانات التي تقدمها لنا'],
  [
    'item',
    'الاستفسارات: اسمك وبريدك الإلكتروني ورسالتك. وبحسب نوع الاستفسار، قد تشمل أيضًا رقم هاتفك وشركتك وموقعك الإلكتروني وتفاصيل مشروعك مثل الخدمة أو المنتج أو الميزانية أو الجدول الزمني أو حجم الفريق أو نوع الشراكة.',
  ],
  [
    'item',
    'طلبات التوظيف: اسمك وبريدك الإلكتروني وموقعك وخبرتك وفترة الإشعار وسيرتك الذاتية. رقم الهاتف ورابط الملف المهني والرسالة التعريفية اختيارية.',
  ],
  ['item', 'الحجوزات: البيانات التي تدخلها في أداة الحجز Calendly، التي تجمعها نيابةً عنا.'],
  ['item', 'الرسائل التي تختار إرسالها إلينا عبر البريد الإلكتروني أو واتساب.'],
  ['item', 'سجل موافقتك: التاريخ ونسخة النص الذي وافقت عليه.'],
  ['text', 'يرجى عدم إرسال معلومات حساسة، مثل البيانات الصحية أو بيانات الدفع، عبر النماذج.'],
  ['heading', 'البيانات التي تُجمع تلقائيًا'],
  [
    'text',
    'عند إرسال نموذج، نستخدم عنوان IP الخاص بك لمنع إساءة الاستخدام. نحفظه كقيمة مشفّرة فقط ولفترة قصيرة. وقد يطّلع فحص أمني من Cloudflare على معلومات تقنية عن متصفحك. وقد تحتفظ الشركة المستضيفة لهذا الموقع بسجلات تقنية.',
  ],
  [
    'text',
    'لا نستخدم أدوات التحليلات والإعلانات إلا إذا سمحت بها في إعدادات ملفات تعريف الارتباط. ويمكنك تغيير اختيارك في أي وقت من الرابط الموجود أسفل كل صفحة.',
  ],
  [
    'item',
    'التحليلات: توضح لنا Google Analytics وMicrosoft Clarity الصفحات التي تتم زيارتها والموقع التقريبي للزوار وأجهزتهم وما ينقرون عليه. ويمكن لأداة Clarity أيضًا إعادة عرض الزيارة. يُخفى ما تكتبه، وكذلك كل ما يظهر داخل نماذج الاستفسار والتوظيف. وتتلقى Clarity أيضًا عناوين الصفحات، ومنها الكلمات التي تبحث عنها في هذا الموقع.',
  ],
  [
    'item',
    'روابط الحملات: إذا سمحت بالتحليلات ووصلت من رابط حملة ثم أرسلت استفسارًا، نحفظ معه مصدر الحملة ووسيلتها واسمها.',
  ],
  [
    'item',
    'الإعلانات: تُخبر أداة Meta Pixel شركة Meta بالصفحات التي تزورها وبإرسال استفسار من نوع معين، حتى نتمكن من قياس إعلاناتنا. وقد تربط Meta ذلك بحسابك لديها. لا نرسل إلى Meta اسمك أو بيانات التواصل الخاصة بك أو رسالتك.',
  ],
  ['heading', 'لماذا نستخدم بياناتك'],
  ['item', 'للرد على استفسارك وإعداد عرض سعر.'],
  ['item', 'لتقييم طلب التوظيف الخاص بك.'],
  ['item', 'لترتيب استشارة أو عرض توضيحي لمنتج.'],
  ['item', 'للحفاظ على أمان الموقع ومنع الرسائل المزعجة.'],
  ['item', 'إذا سمحت بذلك، لفهم كيفية استخدام الموقع وقياس إعلاناتنا.'],
  ['item', 'للوفاء بالتزاماتنا القانونية.'],
  [
    'text',
    'نطلب موافقتك عند إرسال أي نموذج، ويمكنك سحبها في أي وقت. لا نبيع بياناتك، ولا نضيفك إلى قائمة تسويقية دون إذن منفصل منك.',
  ],
  ['heading', 'من يعالج البيانات نيابةً عنا'],
  ['item', 'تحفظ Supabase الاستفسارات والطلبات والسير الذاتية في قاعدة بيانات خاصة.'],
  ['item', 'ترسل Resend رسائل الإشعار والتأكيد.'],
  ['item', 'توفر Cloudflare الفحص الأمني في نماذجنا.'],
  ['item', 'تدير Calendly الحجوزات.'],
  ['item', 'يعالج واتساب، المملوك لشركة Meta، رسائلك إذا تواصلت معنا من خلاله.'],
  ['item', 'تحفظ Sanity المحتوى العام لهذا الموقع، وقد تُحمّل ملفات مثل الكتيّبات من خوادمها.'],
  ['item', 'تشغّل شركة استضافة هذا الموقع.'],
  ['item', 'تعالج Google وMicrosoft وMeta بيانات التحليلات والإعلانات، فقط إذا سمحت بذلك.'],
  [
    'text',
    'قد تعالج هذه الشركات البيانات على خوادم خارج دولة الإمارات العربية المتحدة. لا نشارك إلا ما تحتاجه كل خدمة. وقد نشارك البيانات أيضًا عندما يتطلب القانون ذلك.',
  ],
  ['heading', 'مدة الاحتفاظ بالبيانات'],
  ['item', 'الاستفسارات: يحذفها الموقع بعد 12 شهرًا.'],
  ['item', 'طلبات التوظيف والسير الذاتية: يحذفها الموقع بعد 6 أشهر.'],
  [
    'item',
    'النسخ الاحتياطية: نحتفظ بنسخ مشفّرة لمدة تصل إلى 30 يومًا، لذلك قد تبقى فيها البيانات المحذوفة من الموقع خلال هذه المدة.',
  ],
  ['item', 'محادثات البريد الإلكتروني وواتساب: طوال المدة اللازمة للتعامل مع طلبك وأي عمل يتبعه.'],
  ['heading', 'ملفات تعريف الارتباط وتخزين المتصفح'],
  ['item', 'يتذكر ملف تعريف ارتباط لغتك المفضلة.'],
  ['item', 'يتذكر تخزين المتصفح المظهر الفاتح أو الداكن واختيارك لملفات تعريف الارتباط.'],
  [
    'item',
    'إذا سمحت بالتحليلات، تضع Google Analytics ملفات تعريف ارتباط تبدأ بـ _ga، وتضع Microsoft Clarity الملفين _clck و_clsk. ويتذكر تخزين المتصفح رابط الحملة حتى تغلق علامة التبويب.',
  ],
  ['item', 'إذا سمحت بالإعلانات، تضع Meta Pixel الملفين _fbp و_fbc.'],
  [
    'item',
    'إذا سحبت إذنك، نحذف هذه الملفات من هذا الموقع. وقد تضع Google وMicrosoft وMeta أيضًا ملفات على نطاقاتها الخاصة، ويمكنك حذفها من متصفحك.',
  ],
  ['item', 'قد يستخدم الفحص الأمني في نماذجنا تخزين المتصفح كي يعمل.'],
  [
    'item',
    'لا تُحمّل أداة Calendly إلا بعد أن تختار فتح أداة الحجز، وقد تضع عندها ملفات تعريف ارتباط خاصة بها.',
  ],
  ['heading', 'حقوقك'],
  [
    'text',
    'بموجب القوانين السارية عليك، ومنها المرسوم بقانون اتحادي رقم 45 لسنة 2021 بشأن حماية البيانات الشخصية حيثما ينطبق، قد يحق لك:',
  ],
  ['item', 'الاطلاع على البيانات التي نحتفظ بها عنك والحصول على نسخة منها؛'],
  ['item', 'تصحيحها أو حذفها؛'],
  ['item', 'تقييد استخدامنا لها أو الاعتراض عليه؛'],
  ['item', 'سحب موافقتك؛'],
  ['item', 'تقديم شكوى إلى الجهة المختصة بحماية البيانات.'],
  ['text', 'لتقديم طلب، راسلنا على hello@ajixtech.com. وقد نطلب منك تأكيد هويتك أولًا.'],
  ['heading', 'الأمان'],
  [
    'text',
    'تُحفظ الاستفسارات والطلبات في تخزين خاص لا يمكن للزوار الوصول إليه، ولا تُرفق السير الذاتية برسائل البريد الإلكتروني أبدًا. لا توجد خدمة عبر الإنترنت آمنة تمامًا، لذلك لا يمكننا ضمان الأمان المطلق.',
  ],
  ['heading', 'الأطفال'],
  ['text', 'هذا الموقع مخصص للشركات والمتقدمين للوظائف، وليس موجهًا للأطفال.'],
  ['heading', 'التغييرات على هذه السياسة'],
  [
    'text',
    'ننشر التغييرات في هذه الصفحة. ويوضح التاريخ في أعلاها موعد سريان النسخة التي تمت مراجعتها.',
  ],
]);

const termsEnglish = blocks([
  ['heading', 'About these terms'],
  [
    'text',
    'These terms apply when you use this website, operated by AjiX Technologies ("we"). If you do not agree with them, please do not use the website.',
  ],
  ['heading', 'Using the website'],
  ['text', 'You agree not to:'],
  ['item', 'send false, unlawful or harmful content through our forms;'],
  ['item', 'try to access private areas or data, or disrupt the website;'],
  ['item', 'use automated tools to submit forms or overload the website;'],
  ['item', 'pretend to be another person or company.'],
  ['heading', 'Information on the website'],
  [
    'text',
    'The website describes our services and products in general terms. We work to keep it correct, but it may contain errors or become out of date. It is not professional advice for your situation.',
  ],
  [
    'text',
    'Some products are still in development, and their pages say so. Their features may change. Product previews use sample data.',
  ],
  ['heading', 'Enquiries, quotes and projects'],
  [
    'text',
    'Nothing on this website is a binding offer. Sending an enquiry or booking a meeting does not create a contract for services. Budget ranges in the form only help us understand your needs.',
  ],
  [
    'text',
    'Each project or product subscription needs a separate written agreement covering scope, price, timing and support. If that agreement differs from these terms, the agreement applies.',
  ],
  ['text', 'Reply times shown on the website are targets, not guarantees.'],
  ['heading', 'Intellectual property'],
  [
    'text',
    'The design, text, graphics and software of this website belong to AjiX Technologies or are used with permission. You may view and share links to the pages. You may not copy or reuse the content commercially without our written permission.',
  ],
  [
    'text',
    'Names and logos of other companies belong to their owners. Showing them does not mean that they endorse us.',
  ],
  ['heading', 'Other services and links'],
  [
    'text',
    'The website links to services we do not control, such as Calendly and WhatsApp. Their own terms and privacy policies apply when you use them.',
  ],
  ['heading', 'Availability and responsibility'],
  [
    'text',
    'We may change, pause or remove any part of the website. We do not promise that it will always be available or free of errors.',
  ],
  [
    'text',
    'As far as the law allows, we are not responsible for losses caused by using this website or relying on its general information. These terms do not limit any responsibility that the law does not allow us to limit.',
  ],
  ['heading', 'Privacy'],
  ['text', 'Our Privacy Policy explains how we handle personal data.'],
  ['heading', 'Governing law'],
  ['text', 'These terms are governed by the laws of the United Arab Emirates.'],
  ['heading', 'Changes and contact'],
  [
    'text',
    'We publish changes to these terms on this page. For any question, write to hello@ajixtech.com.',
  ],
]);

const termsArabic = blocks([
  ['heading', 'عن هذه الشروط'],
  [
    'text',
    'تسري هذه الشروط عند استخدامك لهذا الموقع الذي تديره AjiX Technologies ("نحن"). إذا كنت لا توافق عليها، يرجى عدم استخدام الموقع.',
  ],
  ['heading', 'استخدام الموقع'],
  ['text', 'توافق على عدم القيام بما يلي:'],
  ['item', 'إرسال محتوى كاذب أو غير قانوني أو ضار عبر نماذجنا؛'],
  ['item', 'محاولة الوصول إلى أقسام أو بيانات خاصة، أو تعطيل الموقع؛'],
  ['item', 'استخدام أدوات آلية لإرسال النماذج أو إثقال الموقع؛'],
  ['item', 'انتحال صفة شخص أو شركة أخرى.'],
  ['heading', 'المعلومات المنشورة في الموقع'],
  [
    'text',
    'يصف الموقع خدماتنا ومنتجاتنا بشكل عام. نعمل على إبقاء المعلومات صحيحة، لكنها قد تحتوي على أخطاء أو تصبح قديمة، ولا تُعد استشارة مهنية لحالتك.',
  ],
  [
    'text',
    'بعض المنتجات لا تزال قيد التطوير، وتوضح صفحاتها ذلك. وقد تتغير ميزاتها. وتستخدم معاينات المنتجات بيانات تجريبية.',
  ],
  ['heading', 'الاستفسارات وعروض الأسعار والمشاريع'],
  [
    'text',
    'لا يُعد أي محتوى في هذا الموقع عرضًا ملزمًا. ولا ينشئ إرسال استفسار أو حجز اجتماع عقدًا لتقديم الخدمات. وتساعدنا نطاقات الميزانية في النموذج على فهم احتياجاتك فقط.',
  ],
  [
    'text',
    'يحتاج كل مشروع أو اشتراك في منتج إلى اتفاقية مكتوبة منفصلة تحدد النطاق والسعر والمواعيد والدعم. وإذا اختلفت تلك الاتفاقية عن هذه الشروط، تسري الاتفاقية.',
  ],
  ['text', 'مواعيد الرد المذكورة في الموقع أهداف نسعى إليها وليست ضمانات.'],
  ['heading', 'الملكية الفكرية'],
  [
    'text',
    'تصميم هذا الموقع ونصوصه ورسوماته وبرمجياته ملك لـ AjiX Technologies أو مستخدمة بإذن. يمكنك تصفح الصفحات ومشاركة روابطها. ولا يجوز نسخ المحتوى أو إعادة استخدامه تجاريًا دون إذن مكتوب منا.',
  ],
  ['text', 'أسماء الشركات الأخرى وشعاراتها ملك لأصحابها، ولا يعني عرضها أنها تؤيدنا.'],
  ['heading', 'الخدمات والروابط الأخرى'],
  [
    'text',
    'يحتوي الموقع على روابط لخدمات لا نتحكم بها، مثل Calendly وواتساب. وتسري شروطها وسياسات الخصوصية الخاصة بها عند استخدامها.',
  ],
  ['heading', 'التوفر والمسؤولية'],
  [
    'text',
    'يجوز لنا تغيير أي جزء من الموقع أو إيقافه أو إزالته. ولا نضمن أن يكون متاحًا دائمًا أو خاليًا من الأخطاء.',
  ],
  [
    'text',
    'في الحدود التي يسمح بها القانون، لا نتحمل مسؤولية الخسائر الناتجة عن استخدام هذا الموقع أو الاعتماد على معلوماته العامة. ولا تحد هذه الشروط من أي مسؤولية لا يسمح القانون بالحد منها.',
  ],
  ['heading', 'الخصوصية'],
  ['text', 'توضح سياسة الخصوصية كيف نتعامل مع البيانات الشخصية.'],
  ['heading', 'القانون الساري'],
  ['text', 'تخضع هذه الشروط لقوانين دولة الإمارات العربية المتحدة.'],
  ['heading', 'التغييرات والتواصل'],
  ['text', 'ننشر التغييرات على هذه الشروط في هذه الصفحة. لأي سؤال، راسلنا على hello@ajixtech.com.'],
]);

export const legalPages: readonly LegalPage[] = [
  {
    _id: 'legal-privacy-policy',
    _type: 'legalPage',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    kind: 'privacyPolicy',
    slug: { current: 'privacy-policy' },
    title: { en: 'Privacy Policy', ar: 'سياسة الخصوصية' },
    body: { en: privacyEnglish, ar: privacyArabic },
  },
  {
    _id: 'legal-terms-and-conditions',
    _type: 'legalPage',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    kind: 'termsAndConditions',
    slug: { current: 'terms-and-conditions' },
    title: { en: 'Terms and Conditions', ar: 'الشروط والأحكام' },
    body: { en: termsEnglish, ar: termsArabic },
  },
];
