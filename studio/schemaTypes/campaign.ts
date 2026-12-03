import { defineField, defineType } from 'sanity';
import { seoField, slugField, translationField } from './fields';

// Landing page for adverts: /campaigns/<slug>, with the enquiry form.
export const campaign = defineType({
  name: 'campaign',
  title: 'Campaign',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'localeString',
      validation: (rule) => rule.required(),
    }),
    slugField(),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'localeText',
      description: 'Shown below the title and in search results.',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'body', title: 'Body', type: 'localeBlockContent' }),
    defineField({
      name: 'service',
      title: 'Service to preselect in the form',
      type: 'reference',
      to: [{ type: 'service' }],
    }),
    defineField({
      name: 'product',
      title: 'Product to preselect in the form',
      type: 'reference',
      to: [{ type: 'product' }],
      validation: (rule) =>
        rule.custom((value, context) =>
          value && context.document?.service ? 'Choose a service or a product, not both.' : true,
        ),
    }),
    defineField({
      name: 'startsAt',
      title: 'Starts',
      type: 'datetime',
      description: 'Empty: visible as soon as it is published.',
    }),
    defineField({
      name: 'endsAt',
      title: 'Ends',
      type: 'datetime',
      description: 'The page disappears within about an hour of this time.',
      validation: (rule) =>
        rule.custom((value, context) => {
          const startsAt = context.document?.startsAt as string | undefined;
          return value && startsAt && value <= startsAt ? 'Must be after the start.' : true;
        }),
    }),
    translationField,
    seoField,
  ],
  preview: { select: { title: 'title.en', subtitle: 'slug.current' } },
});