import {defineArrayMember, defineField, defineType} from 'sanity'

// YouTube watch, short and embed URLs; the video ID is 11 characters.
export const YOUTUBE_PATTERN =
  /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#].*)?$/

/**
 * Article body. Every member here has a matching renderer in
 * components/articles/ArticleBody.tsx. H1 is reserved for the article title.
 */
export const articleBody = defineType({
  name: 'articleBody',
  title: 'Article body',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Paragraph', value: 'normal'},
        {title: 'Heading 2', value: 'h2'},
        {title: 'Heading 3', value: 'h3'},
        {title: 'Quote', value: 'blockquote'},
      ],
      lists: [
        {title: 'Bullet list', value: 'bullet'},
        {title: 'Numbered list', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Bold', value: 'strong'},
          {title: 'Italic', value: 'em'},
          {title: 'Inline code', value: 'code'},
        ],
        annotations: [
          {
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'URL',
                type: 'url',
                validation: (Rule) => Rule.required().uri({
                  scheme: ['http', 'https', 'mailto'],
                  allowRelative: false,
                }),
              }),
            ],
          },
        ],
      },
    }),
    defineArrayMember({type: 'contentImage'}),
    defineArrayMember({
      name: 'codeBlock',
      title: 'Code / prompt block',
      type: 'object',
      fields: [
        defineField({
          name: 'kind',
          title: 'Kind',
          type: 'string',
          description: 'Every block gets a Copy button. Prompts are shown as wrapped plain text.',
          options: {
            list: [
              {title: 'Code', value: 'code'},
              {title: 'Command', value: 'command'},
              {title: 'Prompt', value: 'prompt'},
              {title: 'Configuration', value: 'config'},
            ],
            layout: 'radio',
            direction: 'horizontal',
          },
          initialValue: 'code',
        }),
        defineField({
          name: 'language',
          title: 'Language',
          type: 'string',
          description: 'Optional, e.g. javascript, python, json, bash. Not needed for prompts.',
        }),
        defineField({name: 'filename', title: 'Filename', type: 'string'}),
        defineField({
          name: 'code',
          title: 'Code',
          type: 'text',
          rows: 12,
          validation: (Rule) => Rule.required().custom((value) =>
            value !== undefined && !value.trim() ? 'Enter code.' : true
          ),
        }),
      ],
      preview: {
        select: {filename: 'filename', language: 'language', kind: 'kind'},
        prepare({filename, language, kind}) {
          const titles: Record<string, string> = {command: 'Command', prompt: 'Prompt', config: 'Configuration'}
          const kindTitle = titles[kind as string] || 'Code'
          return {title: filename || kindTitle + ' block', subtitle: [kindTitle, language].filter(Boolean).join(' · ')}
        },
      },
    }),
    defineArrayMember({
      name: 'table',
      title: 'Table',
      type: 'object',
      fields: [
        defineField({name: 'caption', title: 'Caption', type: 'string'}),
        defineField({
          name: 'hasHeaderRow',
          title: 'First row is a header',
          type: 'boolean',
          initialValue: true,
        }),
        defineField({
          name: 'rows',
          title: 'Rows',
          type: 'array',
          of: [defineArrayMember({
            name: 'tableRow',
            title: 'Row',
            type: 'object',
            fields: [
              defineField({
                name: 'cells',
                title: 'Cells',
                type: 'array',
                of: [defineArrayMember({type: 'string'})],
                validation: (Rule) => Rule.min(1),
              }),
            ],
            preview: {
              select: {cells: 'cells'},
              prepare({cells}) {
                return {title: Array.isArray(cells) ? cells.join(' | ') : 'Empty row'}
              },
            },
          })],
          validation: (Rule) => Rule.required().min(1),
        }),
      ],
      preview: {
        select: {caption: 'caption', rows: 'rows'},
        prepare({caption, rows}) {
          return {
            title: caption || 'Table',
            subtitle: (Array.isArray(rows) ? rows.length : 0) + ' rows',
          }
        },
      },
    }),
    defineArrayMember({
      name: 'youtube',
      title: 'YouTube video',
      type: 'object',
      fields: [
        defineField({
          name: 'url',
          title: 'YouTube URL',
          type: 'url',
          description: 'Paste the video link, e.g. https://www.youtube.com/watch?v=…',
          validation: (Rule) => Rule.required().custom((value) =>
            !value || YOUTUBE_PATTERN.test(String(value)) ? true : 'Enter a valid YouTube video URL.'
          ),
        }),
        defineField({name: 'title', title: 'Video title (for accessibility)', type: 'string'}),
        defineField({name: 'caption', title: 'Caption', type: 'string'}),
      ],
      preview: {select: {title: 'title', subtitle: 'url'}},
    }),
    defineArrayMember({
      name: 'divider',
      title: 'Horizontal separator',
      type: 'object',
      fields: [
        defineField({
          name: 'style',
          title: 'Style',
          type: 'string',
          initialValue: 'line',
          readOnly: true,
          hidden: true,
        }),
      ],
      preview: {prepare: () => ({title: '— Separator —'})},
    }),
  ],
})
