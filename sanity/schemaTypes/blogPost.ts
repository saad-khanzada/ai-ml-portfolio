import {defineArrayMember, defineField, defineType} from 'sanity'

export const blogPost = defineType({
  // Internal type name stays 'blogPost' so existing documents keep working;
  // editors see it as "Article" (published under /articles).
  name: 'blogPost',
  title: 'Article',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required().custom((value) =>
        value !== undefined && !value.trim() ? 'Enter a title.' : true
      ),
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt / summary',
      type: 'text',
      rows: 3,
      description: 'One or two sentences shown on cards and under the title. Also the default meta description.',
      validation: (Rule) => Rule.required().custom((value) =>
        value !== undefined && !value.trim() ? 'Enter an excerpt.' : true
      ).max(300).warning('Aim for 300 characters or fewer.'),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (Rule) => Rule.required().custom((value) =>
        !value?.current || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.current)
          ? true
          : 'Use lowercase letters, numbers, and single hyphens.'
      ),
    }),
    defineField({
      name: 'coverImage',
      title: 'Featured image',
      type: 'contentImage',
      description: 'Shown at 16:9 on the article and cards. Use the crop and hotspot tools to keep the important area visible.',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{type: 'articleCategory'}],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'body',
      title: 'Article content',
      type: 'articleBody',
      validation: (Rule) => Rule.required().min(1).custom((value) => {
        if (!value) return true

        if (!Array.isArray(value)) return 'Article content must be a rich-text array.'

        const hasContent = value.some((item: unknown) => {
          if (!item || typeof item !== 'object') return false
          const block = item as {
            _type?: string
            children?: {text?: string}[]
            asset?: {_ref?: string}
            code?: string
          }

          if (block._type === 'block') {
            return block.children?.some((child) => child.text?.trim())
          }

          if (block._type === 'contentImage') {
            return Boolean(block.asset?._ref)
          }

          if (block._type === 'codeBlock') {
            return Boolean(block.code?.trim())
          }

          return false
        })

        return hasContent ? true : 'Add article content before publishing.'
      }),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Publication date',
      type: 'datetime',
      description: 'Shown as the publication date. Publishing happens when you press Publish; this field does not schedule it.',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required().custom((value) =>
        !value || !Number.isNaN(Date.parse(value))
          ? true
          : 'Enter a valid publication date and time.'
      ),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Updated date',
      type: 'datetime',
      description: 'Optional. Set when you make a meaningful update; shown as "Updated" on the article.',
      validation: (Rule) => Rule.custom((value, context) => {
        const published = context.document?.publishedAt
        if (!value || typeof published !== 'string') return true
        return value >= published ? true : 'The updated date cannot be before the publication date.'
      }),
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: [{type: 'profile'}],
      description: 'Our practice identity (Site Settings).',
      initialValue: {_ref: 'site-profile'},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      options: {layout: 'tags'},
      of: [defineArrayMember({
        type: 'string',
        validation: (Rule) => Rule.required().custom((value) =>
          value !== undefined && !value.trim() ? 'Enter a tag.' : true
        ),
      })],
      validation: (Rule) => Rule.unique(),
    }),
    defineField({
      name: 'relatedProjects',
      title: 'Related projects',
      type: 'array',
      description: 'Search and add one or more published projects. Drag to reorder; remove an item from its menu. Leave empty to hide the section.',
      of: [defineArrayMember({
        type: 'reference',
        to: [{type: 'project'}],
        // Weak, so a linked project can still be unpublished or deleted; the site skips it.
        weak: true,
        options: {
          disableNew: true,
          filter: 'defined(slug.current) && !(_id in path("drafts.**"))',
        },
      })],
      validation: (Rule) => Rule.unique().max(4),
    }),
    defineField({
      name: 'relatedArticles',
      title: 'Related articles',
      type: 'array',
      description: 'Search and add one or more published articles. Drag to reorder; remove an item from its menu. Leave empty to hide the section.',
      of: [defineArrayMember({
        type: 'reference',
        to: [{type: 'blogPost'}],
        weak: true,
        options: {
          disableNew: true,
          filter: ({document}) => ({
            filter: 'defined(slug.current) && !(_id in path("drafts.**")) && _id != $self',
            params: {self: String(document._id ?? '').replace(/^drafts\./, '')},
          }),
        },
      })],
      validation: (Rule) => Rule.unique().max(4),
    }),
    defineField({
      // Previous single-project field. Still read by the live site, so it is kept;
      // shown only while it has a value and used only when Related projects is empty.
      name: 'relatedProject',
      title: 'Related project (previous field)',
      type: 'reference',
      to: [{type: 'project'}],
      description: 'Kept for compatibility. Used only when Related projects above is empty. Add the project there instead.',
      hidden: ({document}) => !document?.relatedProject,
    }),
    defineField({
      // Replaced by automatic ordering: the newest article leads the Insights page.
      name: 'featured',
      title: 'Featured article',
      type: 'boolean',
      hidden: true,
      initialValue: false,
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO title',
      type: 'string',
      validation: (Rule) => Rule.max(60).warning('Aim for 60 characters or fewer.'),
    }),
    defineField({
      name: 'seoDescription',
      title: 'Meta description',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.max(160).warning('Aim for 160 characters or fewer.'),
    }),
    defineField({
      name: 'socialImage',
      title: 'Social sharing image',
      type: 'contentImage',
      description: 'Optional. Used when the article is shared; defaults to the featured image. Best at 1200 x 630.',
    }),
  ],
  orderings: [
    {
      title: 'Publication date, newest first',
      name: 'publishedAtDesc',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'category.title',
      media: 'coverImage',
    },
  },
})
