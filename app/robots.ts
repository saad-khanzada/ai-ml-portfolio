import type {MetadataRoute} from 'next'
import {SITE_ORIGIN} from '@/lib/metadata'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // The editing Studio and API endpoints are not public content.
      disallow: ['/studio', '/api/'],
    },
    sitemap: new URL('/sitemap.xml', SITE_ORIGIN).href,
  }
}
