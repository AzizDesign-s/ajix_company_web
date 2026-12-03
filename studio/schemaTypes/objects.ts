import { defineArrayMember, defineField, defineType } from 'sanity';

// Shared object types. English is the source language and always required;
// Arabic is optional and tracked by the document's translation status.

export const localeString = defineType({
  name: 'localeString',
  title: 'Text (English / Arabic)',
  type: 'object',
  fields: [
    defineField({
      name: 'en',
      title: 'English',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'ar', title: 'Arabic', type: 'string' }),
  ],
});

export const localeText = defineType({
  name: 'localeText',
  title: 'Paragraph (English / Arabic)',
  type: 'object',
  fields: [
    defineField({
      name: 'en',
      title: 'English',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'ar', title: 'Arabic', type: 'text', rows: 3 }),
  ],
});

// Rich text the website renders: paragraphs, H3 subheadings, bullet lists,
// bold/italic and links.
const blockMember = defineArrayMember({
  type: 'block',
  styles: [
    { title: 'Paragraph', value: 'normal' },
    { title: 'Subheading', value: 'h3' },
  ],
  lists: [{ title: 'Bullets', value: 'bullet' }],
  marks: {
    decorators: [
      { title: 'Bold', value: 'strong' },
      { title: 'Italic', value: 'em' },
    ],
    annotations: [
      defineArrayMember({
        name: 'link',
        title: 'Link',
        type: 'object',
        fields: [
          defineField({
            name: 'href',
            title: 'URL',
            type: 'url',
            validation: (rule) =>
              rule.required().uri({ scheme: ['https', 'mailto'], allowRelative: true }),
          }),
        ],
      }),
    ],
  },
});

export const localeBlockContent = defineType({
  name: 'localeBlockContent',
  title: 'Rich text (English / Arabic)',
  type: 'object',
  fields: [
    defineField({ name: 'en', title: 'English', type: 'array', of: [blockMember] }),
    defineField({ name: 'ar', title: 'Arabic', type: 'array', of: [blockMember] }),
  ],
});

export const translationStatus = defineType({
  name: 'translationStatus',
  title: 'Translation status',
  type: 'object',
  fields: [
    defineField({
      name: 'ar',
      title: 'Arabic',
      type: 'string',
      description: 'Only "Approved" Arabic is treated as final.',
      options: {
        list: [
          { title: 'Missing', value: 'missing' },
          { title: 'Draft (not yet reviewed)', value: 'draft' },
          { title: 'Approved', value: 'approved' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'draft',
      validation: (rule) => rule.required(),
    }),
  ],
});

export const imageWithAlt = defineType({
  name: 'imageWithAlt',
  title: 'Image',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'localeString',
      description: 'Describe the image for people who cannot see it.',
      validation: (rule) => rule.required(),
    }),
  ],
});

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({ name: 'title', title: 'Page title', type: 'localeString' }),
    defineField({ name: 'description', title: 'Meta description', type: 'localeText' }),
    defineField({ name: 'ogImage', title: 'Social sharing image', type: 'imageWithAlt' }),
    defineField({
      name: 'noIndex',
      title: 'Hide from search engines',
      type: 'boolean',
      initialValue: false,
    }),
  ],
});