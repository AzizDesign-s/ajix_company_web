import type { StructureResolver } from 'sanity/structure';

export const SINGLETON_TYPES = new Set(['siteSettings']);

// Studio sidebar grouped by purpose.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site settings')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.divider(),
      S.documentTypeListItem('service').title('Services'),
      S.documentTypeListItem('product').title('Products'),
      S.documentTypeListItem('industry').title('Industries'),
      S.documentTypeListItem('caseStudy').title('Case studies'),
      S.documentTypeListItem('insight').title('Insights'),
      S.documentTypeListItem('job').title('Jobs'),
      S.divider(),
      S.documentTypeListItem('testimonial').title('Testimonials'),
      S.documentTypeListItem('clientLogo').title('Client logos'),
      S.documentTypeListItem('teamMember').title('Team'),
      S.documentTypeListItem('faq').title('FAQs'),
      S.documentTypeListItem('download').title('Downloads'),
      S.divider(),
      S.documentTypeListItem('campaign').title('Campaigns'),
      S.documentTypeListItem('legalPage').title('Legal pages'),
    ]);