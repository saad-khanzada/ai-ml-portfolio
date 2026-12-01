import {defineLocations, type PresentationPluginOptions} from 'sanity/presentation'

/** Where each previewable document appears on the site (used by the Presentation tool). */
export const resolve: PresentationPluginOptions['resolve'] = {
  locations: {
    blogPost: defineLocations({
      select: {title: 'title', slug: 'slug.current'},
      resolve: (doc) => ({
        locations: [
          ...(doc?.slug ? [{title: doc.title || 'Untitled article', href: `/articles/${doc.slug}`}] : []),
          {title: 'Insights', href: '/articles'},
        ],
      }),
    }),
    articleCategory: defineLocations({
      select: {title: 'title', slug: 'slug.current'},
      resolve: (doc) => ({
        locations: doc?.slug
          ? [{title: doc.title || 'Category', href: `/articles?category=${doc.slug}`}]
          : [{title: 'Insights', href: '/articles'}],
      }),
    }),
  },
}
