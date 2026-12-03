import { defineArrayMember, defineField, defineType } from 'sanity';
import {
  orderField,
  permissionField,
  publishedAtField,
  seoField,
  slugField,
  translationField,
} from './fields';

const refs = (name: string, title: string, to: string[]) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [defineArrayMember({ type: 'reference', to: to.map((type) => ({ type })) })],
  });

const required = <T extends { required: () => T }>(rule: T) => rule.required();

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'localeString', validation: required }),
    slugField(),
    orderField,
    defineField({ name: 'summary', title: 'Summary', type: 'localeText', validation: required }),
    defineField({ name: 'body', title: 'Body', type: 'localeBlockContent' }),
    defineField({
      name: 'deliverables',
      title: 'Deliverables',
      type: 'array',
      of: [defineArrayMember({ type: 'localeString' })],
    }),
    defineField({
      name: 'processSteps',
      title: 'Process steps',
      type: 'array',
      of: [defineArrayMember({ type: 'localeString' })],
    }),
    refs('faqs', 'FAQs', ['faq']),
    refs('relatedCaseStudies', 'Related case studies', ['caseStudy']),
    translationField,
    seoField,
  ],
  orderings: [{ title: 'Display order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title.en', subtitle: 'slug.current' } },
});

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'localeString', validation: required }),
    slugField('name.en', ['compare']),
    orderField,
    defineField({ name: 'tagline', title: 'Tagline', type: 'localeString', validation: required }),
    defineField({ name: 'summary', title: 'Summary', type: 'localeText', validation: required }),
    defineField({ name: 'bestFor', title: 'Best for (comparison)', type: 'localeString' }),
    defineField({ name: 'helpsYou', title: 'Helps you (comparison)', type: 'localeString' }),
    defineField({ name: 'body', title: 'Body', type: 'localeBlockContent' }),
    defineField({
      name: 'status',
      title: 'Release status',
      type: 'string',
      options: {
        list: [
          { title: 'Concept', value: 'concept' },
          { title: 'In development', value: 'development' },
          { title: 'Beta', value: 'beta' },
          { title: 'Available now', value: 'live' },
        ],
        layout: 'radio',
      },
      validation: required,
    }),
    defineField({
      name: 'demoEligible',
      title: 'Demos may be booked',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'modules',
      title: 'Modules',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'productModule',
          title: 'Module',
          type: 'object',
          fields: [
            defineField({ name: 'name', title: 'Name', type: 'localeString', validation: required }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'localeText',
              validation: required,
            }),
            defineField({
              name: 'available',
              title: 'Working in the current build',
              type: 'boolean',
              description: 'Only verified, working functionality may be marked available.',
              initialValue: false,
            }),
          ],
          preview: { select: { title: 'name.en', available: 'available' } },
        }),
      ],
    }),
    defineField({
      name: 'screenshots',
      title: 'Screenshots (real, private data removed)',
      type: 'array',
      of: [defineArrayMember({ type: 'imageWithAlt' })],
    }),
    defineField({
      name: 'brochure',
      title: 'Brochure',
      type: 'reference',
      to: [{ type: 'download' }],
    }),
    defineField({
      name: 'loginUrl',
      title: 'Login URL (only when verified)',
      type: 'url',
      validation: (rule) => rule.uri({ scheme: ['https'] }),
    }),
    refs('faqs', 'FAQs', ['faq']),
    translationField,
    seoField,
  ],
  preview: { select: { title: 'name.en', subtitle: 'status' } },
});

export const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  fields: [
    defineField({ name: 'question', title: 'Question', type: 'localeString', validation: required }),
    defineField({ name: 'answer', title: 'Answer', type: 'localeBlockContent' }),
    translationField,
  ],
  preview: { select: { title: 'question.en' } },
});

export const industry = defineType({
  name: 'industry',
  title: 'Industry',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'localeString', validation: required }),
    slugField(),
    defineField({ name: 'summary', title: 'Summary', type: 'localeText', validation: required }),
    defineField({ name: 'body', title: 'Body', type: 'localeBlockContent' }),
    refs('relatedServices', 'Related services', ['service']),
    refs('relatedProducts', 'Related products', ['product']),
    refs('relatedCaseStudies', 'Related case studies', ['caseStudy']),
    translationField,
    seoField,
  ],
  preview: { select: { title: 'title.en', subtitle: 'slug.current' } },
});

export const caseStudy = defineType({
  name: 'caseStudy',
  title: 'Case study',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'localeString',
      description: 'Project names may stay in English only.',
      validation: required,
    }),
    slugField(),
    defineField({ name: 'clientName', title: 'Client name (only if approved)', type: 'string' }),
    permissionField(
      'publicationApproved',
      'Client approved publication',
      'Publish only after the client has approved publication.',
    ),
    defineField({ name: 'summary', title: 'Summary', type: 'localeText', validation: required }),
    defineField({ name: 'body', title: 'Overview', type: 'localeBlockContent' }),
    defineField({
      name: 'coverImage',
      title: 'Cover image',
      type: 'imageWithAlt',
      validation: required,
    }),
    refs('services', 'Services', ['service']),
    refs('industries', 'Industries', ['industry']),
    defineField({
      name: 'outcomes',
      title: 'Outcomes',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'outcome',
          type: 'object',
          fields: [
            defineField({ name: 'label', title: 'Label', type: 'localeString', validation: required }),
            defineField({ name: 'value', title: 'Value', type: 'string', validation: required }),
            defineField({
              name: 'verified',
              title: 'Verified with the client',
              type: 'boolean',
              description: 'Unverified outcomes are never shown.',
              initialValue: false,
            }),
          ],
          preview: { select: { title: 'label.en', subtitle: 'value' } },
        }),
      ],
    }),
    publishedAtField,
    translationField,
    seoField,
  ],
  preview: { select: { title: 'title.en', subtitle: 'slug.current', media: 'coverImage' } },
});

export const insight = defineType({
  name: 'insight',
  title: 'Insight',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'localeString', validation: required }),
    slugField(),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          { title: 'Article', value: 'article' },
          { title: 'News', value: 'news' },
          { title: 'Product update', value: 'productUpdate' },
        ],
        layout: 'radio',
      },
      validation: required,
    }),
    defineField({ name: 'excerpt', title: 'Excerpt', type: 'localeText', validation: required }),
    defineField({ name: 'body', title: 'Body', type: 'localeBlockContent' }),
    defineField({ name: 'coverImage', title: 'Cover image', type: 'imageWithAlt' }),
    defineField({
      name: 'authorName',
      title: 'Author (leave empty for "AjiX Technologies team")',
      type: 'string',
    }),
    permissionField(
      'publicationApproved',
      'Reviewed and approved',
      'Publish only reviewed, approved posts.',
    ),
    publishedAtField,
    translationField,
    seoField,
  ],
  orderings: [
    { title: 'Newest first', name: 'publishedAtDesc', by: [{ field: 'publishedAt', direction: 'desc' }] },
  ],
  preview: { select: { title: 'title.en', subtitle: 'category', media: 'coverImage' } },
});

export const job = defineType({
  name: 'job',
  title: 'Job',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Job title', type: 'localeString', validation: required }),
    slugField(),
    defineField({
      name: 'department',
      title: 'Department',
      type: 'string',
      options: {
        list: [
          { title: 'Engineering', value: 'engineering' },
          { title: 'Design', value: 'design' },
          { title: 'Marketing', value: 'marketing' },
          { title: 'Sales', value: 'sales' },
          { title: 'Operations', value: 'operations' },
        ],
      },
      validation: required,
    }),
    defineField({ name: 'location', title: 'Location', type: 'localeString', validation: required }),
    defineField({
      name: 'employmentType',
      title: 'Employment type',
      type: 'string',
      options: {
        list: [
          { title: 'Full-time', value: 'fullTime' },
          { title: 'Part-time', value: 'partTime' },
          { title: 'Contract', value: 'contract' },
          { title: 'Internship', value: 'internship' },
        ],
      },
      validation: required,
    }),
    defineField({ name: 'summary', title: 'Summary', type: 'localeText', validation: required }),
    defineField({ name: 'body', title: 'Description', type: 'localeBlockContent' }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'Open', value: 'open' },
          { title: 'Closed', value: 'closed' },
        ],
        layout: 'radio',
      },
      initialValue: 'open',
      validation: required,
    }),
    defineField({
      name: 'closesAt',
      title: 'Applications close (UAE time)',
      type: 'datetime',
      description: 'After this time the job is treated as closed.',
    }),
    publishedAtField,
    translationField,
    seoField,
  ],
  preview: { select: { title: 'title.en', subtitle: 'status' } },
});

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({ name: 'quote', title: 'Quote', type: 'localeText', validation: required }),
    defineField({ name: 'personName', title: 'Name', type: 'string', validation: required }),
    defineField({ name: 'personRole', title: 'Role', type: 'localeString' }),
    defineField({ name: 'companyName', title: 'Company', type: 'string' }),
    permissionField(
      'consentConfirmed',
      'Written permission received',
      'Publish only with the client’s written permission.',
    ),
    translationField,
  ],
  preview: { select: { title: 'personName', subtitle: 'companyName' } },
});

export const clientLogo = defineType({
  name: 'clientLogo',
  title: 'Client logo',
  type: 'document',
  fields: [
    defineField({ name: 'companyName', title: 'Company', type: 'string', validation: required }),
    defineField({
      name: 'logo',
      title: 'Logo (SVG or PNG)',
      type: 'image',
      options: { accept: 'image/svg+xml,image/png' },
      validation: required,
    }),
    permissionField(
      'consentConfirmed',
      'Permission to show the logo',
      'Publish only with the client’s permission to show their logo.',
    ),
    orderField,
    translationField,
  ],
  preview: { select: { title: 'companyName', media: 'logo' } },
});

export const teamMember = defineType({
  name: 'teamMember',
  title: 'Team member',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'localeString', validation: required }),
    defineField({ name: 'role', title: 'Role', type: 'localeString', validation: required }),
    defineField({ name: 'photo', title: 'Photo', type: 'imageWithAlt' }),
    permissionField(
      'consentConfirmed',
      'Agreed to be shown',
      'Publish only after this person agreed to appear on the website.',
    ),
    orderField,
    translationField,
  ],
  preview: { select: { title: 'name.en', subtitle: 'role.en', media: 'photo' } },
});

export const download = defineType({
  name: 'download',
  title: 'Download',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'localeString', validation: required }),
    defineField({
      name: 'kind',
      title: 'Kind',
      type: 'string',
      options: {
        list: [
          { title: 'Company profile', value: 'companyProfile' },
          { title: 'Brochure', value: 'brochure' },
          { title: 'Other', value: 'other' },
        ],
      },
      validation: required,
    }),
    defineField({
      name: 'file',
      title: 'PDF file',
      type: 'file',
      options: { accept: 'application/pdf' },
      validation: required,
    }),
    translationField,
  ],
  preview: { select: { title: 'title.en', subtitle: 'kind' } },
});

export const legalPage = defineType({
  name: 'legalPage',
  title: 'Legal page',
  type: 'document',
  fields: [
    defineField({
      name: 'kind',
      title: 'Kind',
      type: 'string',
      options: {
        list: [
          { title: 'Privacy policy', value: 'privacyPolicy' },
          { title: 'Terms and conditions', value: 'termsAndConditions' },
        ],
      },
      validation: required,
    }),
    defineField({ name: 'title', title: 'Title', type: 'localeString', validation: required }),
    slugField(),
    defineField({ name: 'body', title: 'Body', type: 'localeBlockContent' }),
    defineField({
      name: 'reviewedAt',
      title: 'Legally reviewed on',
      type: 'date',
      description: 'Legal pages are published only after review.',
    }),
    defineField({ name: 'effectiveFrom', title: 'Effective from', type: 'date' }),
    translationField,
    seoField,
  ],
  preview: { select: { title: 'title.en', subtitle: 'kind' } },
});

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'companyName',
      title: 'Company name',
      type: 'localeString',
      validation: required,
    }),
    defineField({ name: 'contactEmail', title: 'Contact email', type: 'string' }),
    defineField({
      name: 'whatsappNumber',
      title: 'WhatsApp number (digits only, international format)',
      type: 'string',
      validation: (rule) => rule.regex(/^\d{8,15}$/, { name: 'digits' }),
    }),
    defineField({
      name: 'bookingUrls',
      title: 'Booking links',
      type: 'object',
      fields: [
        defineField({ name: 'consultation', title: 'Consultation', type: 'url' }),
        defineField({ name: 'productDemo', title: 'Product demo', type: 'url' }),
      ],
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social links (verified only)',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'socialLink',
          type: 'object',
          fields: [
            defineField({ name: 'platform', title: 'Platform', type: 'string', validation: required }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
              validation: (rule) => rule.required().uri({ scheme: ['https'] }),
            }),
          ],
        }),
      ],
    }),
    translationField,
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});