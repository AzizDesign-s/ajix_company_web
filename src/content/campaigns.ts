import type { Campaign, RichTextBlock } from '@/types/content';

// SAMPLE campaigns for local previews and the automated tests only. They are
// never imported into Sanity, so the live site does not show them.

const UPDATED = '2026-12-03T00:00:00.000Z';

function paragraph(key: string, text: string): RichTextBlock {
  return {
    _type: 'block',
    _key: key,
    style: 'normal',
    markDefs: [],
    children: [{ _type: 'span', _key: `${key}-text`, text, marks: [] }],
  };
}

export const campaigns: readonly Campaign[] = [
  {
    _id: 'campaign-sample',
    _type: 'campaign',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'sample-campaign' },
    title: {
      en: 'Sample campaign: digital marketing for businesses',
      ar: 'حملة تجريبية: التسويق الرقمي للشركات',
    },
    summary: {
      en: 'This is a sample used to preview the campaign layout. It is not a real offer.',
      ar: 'هذا نموذج لمعاينة تصميم صفحة الحملة، وليس عرضًا حقيقيًا.',
    },
    body: {
      en: [
        paragraph('intro', 'Describe the offer here: who it is for and what is included.'),
        paragraph('next', 'Visitors send their enquiry with the form below.'),
      ],
      ar: [
        paragraph('intro', 'اكتب وصف العرض هنا: لمن هو وما الذي يشمله.'),
        paragraph('next', 'يرسل الزوار استفساراتهم من خلال النموذج أدناه.'),
      ],
    },
    service: { _ref: 'service-digital-marketing' },
    seo: { noIndex: true },
  },
  {
    _id: 'campaign-sample-ended',
    _type: 'campaign',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'sample-ended-campaign' },
    title: { en: 'Sample campaign: ended', ar: 'حملة تجريبية: منتهية' },
    summary: {
      en: 'This sample has ended and must not be shown.',
      ar: 'انتهى هذا النموذج ويجب ألا يظهر.',
    },
    body: { en: [], ar: [] },
    startsAt: '2026-01-01T00:00:00+04:00',
    endsAt: '2026-02-01T00:00:00+04:00',
    seo: { noIndex: true },
  },
];
