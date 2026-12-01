import {defineArrayMember, defineField, defineType} from 'sanity'

const notBlank = (label: string) => (value: string | undefined) =>
  value !== undefined && !value.trim() ? 'Enter ' + label + '.' : true

const bulletList = (name: string, title: string, description?: string) => defineField({
  name,
  title,
  type: 'array',
  description,
  of: [defineArrayMember({
    type: 'string',
    validation: (Rule) => Rule.required().custom((value) =>
      value !== undefined && !value.trim() ? 'Enter text or remove this item.' : true
    ),
  })],
})

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Service name',
      type: 'string',
      validation: (Rule) => Rule.required().custom(notBlank('a service name')),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'Used as the section anchor on the Services page (e.g. /services#lead-management).',
      options: {source: 'title', maxLength: 64},
      validation: (Rule) => Rule.required().custom((value) =>
        !value?.current || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.current)
          ? true
          : 'Use lowercase letters, numbers, and single hyphens.'
      ),
    }),
    defineField({
      name: 'tier',
      title: 'Prominence',
      type: 'string',
      description: 'Primary is featured first and largest. Use it for one service only.',
      options: {
        list: [
          {title: 'Primary specialization', value: 'primary'},
          {title: 'Core service', value: 'core'},
          {title: 'Additional capability', value: 'additional'},
        ],
        layout: 'radio',
      },
      initialValue: 'core',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'availability',
      title: 'Availability label',
      type: 'string',
      description: 'Use "Available on request" when no verified demo is published yet.',
      options: {
        list: [
          {title: 'Available (has published work)', value: 'available'},
          {title: 'Available on request', value: 'on-request'},
        ],
        layout: 'radio',
      },
      initialValue: 'available',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short description',
      type: 'text',
      rows: 2,
      description: 'One or two sentences used on the homepage card.',
      validation: (Rule) => Rule.required().custom(notBlank('a short description')),
    }),
    defineField({
      name: 'problem',
      title: 'The problem',
      type: 'text',
      rows: 3,
      description: 'The business problem in plain language.',
    }),
    bulletList('whatWeBuild', 'What we build', '3 to 5 short items, in plain language.'),
    bulletList('outcomes', 'How it helps', 'Outcomes without numbers or guarantees.'),
    bulletList('notIncluded', 'Not included', 'Clear boundaries, e.g. "Not a CRM replacement".'),
    defineField({
      name: 'relatedProjects',
      title: 'Related work',
      type: 'array',
      description: 'Only link real, published projects.',
      of: [defineArrayMember({type: 'reference', to: [{type: 'project'}]})],
      validation: (Rule) => Rule.unique(),
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display order',
      type: 'number',
      validation: (Rule) => Rule.integer().min(0),
    }),
  ],
  orderings: [
    {
      title: 'Display order',
      name: 'displayOrderAsc',
      by: [{field: 'displayOrder', direction: 'asc'}],
    },
  ],
  preview: {
    select: {title: 'title', subtitle: 'tier'},
  },
})
