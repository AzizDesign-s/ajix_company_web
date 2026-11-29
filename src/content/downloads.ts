import type { Download } from '@/types/content';

// Public downloads in the CMS contract shape. Read only through
// src/lib/content/downloads.ts. Files live in public/; the current files are
// PLACEHOLDERS (see src/content/productMedia.ts) and must be replaced with
// the real PDFs (same paths) before launch. fileSizeBytes is 0 until the
// real files exist (size is not displayed).

const UPDATED = '2026-11-29T00:00:00.000Z';

export const downloads: readonly Download[] = [
  {
    _id: 'download-crm-brochure',
    _type: 'download',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    title: { en: 'CRM Software brochure', ar: 'كتيّب برنامج إدارة علاقات العملاء' },
    kind: 'brochure',
    fileRef: '/brochures/crm-brochure.pdf',
    fileSizeBytes: 0,
  },
  {
    _id: 'download-hrms-brochure',
    _type: 'download',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    title: { en: 'HRMS Software brochure', ar: 'كتيّب برنامج إدارة الموارد البشرية' },
    kind: 'brochure',
    fileRef: '/brochures/hrms-brochure.pdf',
    fileSizeBytes: 0,
  },
  {
    _id: 'download-company-profile',
    _type: 'download',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    title: {
      en: 'AjiX Technologies company profile',
      ar: 'الملف التعريفي لشركة AjiX Technologies',
    },
    kind: 'companyProfile',
    fileRef: '/downloads/company-profile.pdf',
    fileSizeBytes: 0,
  },
];
