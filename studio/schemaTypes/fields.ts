import { defineField } from 'sanity';

// Fields shared by many document types.

export const translationField = defineField({
  name: 'translation',
  title: 'Translation',
  type: 'translationStatus',
  initialValue: { ar: 'draft' },
  validation: (rule) => rule.required(),
});

export const seoField = defineField({ name: 'seo', title: 'SEO', type: 'seo' });

export function slugField(source = 'title.en', reserved: readonly string[] = []) {
  return defineField({
    name: 'slug',
    title: 'URL slug (English, shared by both languages)',
    type: 'slug',
    description: 'Changing a published slug breaks links; ask for a redirect first.',
    options: { source, maxLength: 96 },
    validation: (rule) =>
      rule.required().custom((value) =>
        value?.current && reserved.includes(value.current)
          ? `"${value.current}" is reserved by the website.`
          : true,
      ),
  });
}

export const orderField = defineField({
  name: 'order',
  title: 'Display order',
  type: 'number',
  initialValue: 1,
  validation: (rule) => rule.required().integer().min(0),
});

export function permissionField(name: string, title: string, message: string) {
  return defineField({
    name,
    title,
    type: 'boolean',
    initialValue: false,
    description: message,
    validation: (rule) => rule.custom((value) => (value === true ? true : message)),
  });
}

export const publishedAtField = defineField({
  name: 'publishedAt',
  title: 'Published on',
  type: 'date',
  validation: (rule) => rule.required(),
});