import type { TeamMember } from '@/types/content';

// Leadership shown on the About page. Only people who approved publication
// (consentConfirmed: true) appear. Read only through src/lib/content/team.ts.
// Founder name, title and photo confirmed by the owner (Sprint 25). The
// Arabic spelling of the name is not yet confirmed, so only English is set
// (rendered with lang="en" on Arabic pages). Arabic role is a draft.

const UPDATED = '2026-11-29T00:00:00.000Z';

export const team: readonly TeamMember[] = [
  {
    _id: 'team-abdul-aziz',
    _type: 'teamMember',
    _updatedAt: UPDATED,
    translation: { ar: 'draft' },
    name: { en: 'Abdul Aziz' },
    role: { en: 'Founder & CEO', ar: 'المؤسس والرئيس التنفيذي' },
    photo: {
      assetRef: '/images/team/abdul-aziz.jpg',
      alt: {
        en: 'Abdul Aziz, Founder & CEO',
        ar: 'Abdul Aziz، المؤسس والرئيس التنفيذي',
      },
      width: 1400,
      height: 1344,
    },
    consentConfirmed: true,
    order: 1,
  },
];
