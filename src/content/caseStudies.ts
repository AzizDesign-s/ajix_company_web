import type { CaseStudy } from '@/types/content';

// Local case studies in the CMS contract shape. Only entries with
// publicationApproved: true are rendered. Read only through
// src/lib/content/caseStudies.ts. Replaced by Sanity in Sprint 37.
// Sprint 26: four case studies approved by the owner (client approval
// confirmed). Summaries are the approved portfolio descriptions; outcomes are
// intentionally empty until verified. Project names stay in Latin (English);
// Arabic summaries are drafts. Covers come from the reference portfolio
// (520×213) and should be replaced with higher-resolution images.

const UPDATED = '2026-11-29T00:00:00.000Z';
const PUBLISHED = '2026-11-29';

export const caseStudies: readonly CaseStudy[] = [
  {
    _id: 'case-qr-ordering',
    _type: 'caseStudy',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'qr-ordering-digital-system' },
    title: { en: 'QR Ordering (Digital System)' },
    publicationApproved: true,
    summary: {
      en: 'A SaaS-based restaurant ordering platform that streamlines menu browsing, QR ordering, payments, and order management with an intuitive customer and admin experience.',
      ar: 'منصة طلبات للمطاعم قائمة على البرمجيات كخدمة، تسهّل تصفح القائمة والطلب عبر رمز QR والدفع وإدارة الطلبات بتجربة سهلة للعملاء والإدارة.',
    },
    body: { en: [], ar: [] },
    coverImage: {
      assetRef: '/images/work/qr.png',
      alt: {
        en: 'QR Ordering (Digital System) project cover',
        ar: 'صورة غلاف مشروع QR Ordering (Digital System)',
      },
      width: 520,
      height: 213,
    },
    services: [{ _ref: 'service-custom-software' }, { _ref: 'service-ui-ux-design' }],
    industries: [{ _ref: 'industry-hospitality' }],
    outcomes: [],
    publishedAt: PUBLISHED,
  },
  {
    _id: 'case-dubai-sky-taxi',
    _type: 'caseStudy',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'dubai-sky-taxi' },
    title: { en: 'Dubai Sky Taxi' },
    publicationApproved: true,
    summary: {
      en: "A modern booking experience for Dubai's future air mobility service, featuring route selection, digital ticketing, and Nol Card integration with responsive frontend development.",
      ar: 'تجربة حجز حديثة لخدمة التنقل الجوي المستقبلية في دبي، تشمل اختيار المسار والتذاكر الرقمية والتكامل مع بطاقة نول، مع تطوير واجهات متجاوبة.',
    },
    body: { en: [], ar: [] },
    coverImage: {
      assetRef: '/images/work/taxi.png',
      alt: { en: 'Dubai Sky Taxi project cover', ar: 'صورة غلاف مشروع Dubai Sky Taxi' },
      width: 520,
      height: 213,
    },
    services: [{ _ref: 'service-custom-websites' }, { _ref: 'service-ui-ux-design' }],
    industries: [],
    outcomes: [],
    publishedAt: PUBLISHED,
  },
  {
    _id: 'case-apex-driveos',
    _type: 'caseStudy',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'apex-driveos' },
    title: { en: 'Apex DriveOS' },
    publicationApproved: true,
    summary: {
      en: 'A React-powered enterprise SaaS dashboard for automotive dealerships, including inventory, CRM, customer management, service operations, and analytics.',
      ar: 'لوحة تحكم مؤسسية بنظام البرمجيات كخدمة لوكالات السيارات مبنية بتقنية React، تشمل المخزون وإدارة علاقات العملاء وإدارة العملاء وعمليات الخدمة والتحليلات.',
    },
    body: { en: [], ar: [] },
    coverImage: {
      assetRef: '/images/work/apex.png',
      alt: { en: 'Apex DriveOS project cover', ar: 'صورة غلاف مشروع Apex DriveOS' },
      width: 520,
      height: 213,
    },
    services: [{ _ref: 'service-custom-software' }, { _ref: 'service-ui-ux-design' }],
    industries: [{ _ref: 'industry-automotive' }],
    outcomes: [],
    publishedAt: PUBLISHED,
  },
  {
    _id: 'case-albatographia',
    _type: 'caseStudy',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    slug: { current: 'albatographia' },
    title: { en: 'Albatographia' },
    publicationApproved: true,
    summary: {
      en: 'A motion-driven website for a social media agency focused on storytelling, engaging animations, and conversion-focused user experiences.',
      ar: 'موقع إلكتروني يعتمد على الحركة لوكالة تواصل اجتماعي، يركّز على سرد القصص والرسوم المتحركة الجذابة وتجارب مستخدم تركّز على التحويل.',
    },
    body: { en: [], ar: [] },
    coverImage: {
      assetRef: '/images/work/alba.png',
      alt: { en: 'Albatographia project cover', ar: 'صورة غلاف مشروع Albatographia' },
      width: 520,
      height: 213,
    },
    services: [{ _ref: 'service-custom-websites' }, { _ref: 'service-ui-ux-design' }],
    industries: [],
    outcomes: [],
    publishedAt: PUBLISHED,
  },
];
