import 'server-only'

import {STATIC_EXPORT} from '@/lib/site'
import {client} from './client'

const publishedClient = client.withConfig({
  perspective: 'published',
  useCdn: false,
  stega: false,
  timeout: 10000,
})

export class CmsFetchError extends Error {
  constructor() {
    super('CMS content is temporarily unavailable.')
    this.name = 'CmsFetchError'
  }
}

export async function fetchPublishedQuery<
  Q extends keyof SanityQueries & string,
>(
  query: Q,
  params: Record<string, string> = {},
  options: {tags?: string[]} = {},
): Promise<SanityQueries[Q]> {
  try {
    return await publishedClient.fetch<SanityQueries[Q]>(
      query,
      params,
      {
        // Time-based refresh as a fallback; tagged data is also refreshed
        // immediately by the Sanity webhook (app/api/revalidate).
        next: {revalidate: 60, tags: options.tags},
      },
    )
  } catch (error) {
    // A static build must stop here. Otherwise a short outage would be published
    // as "temporarily unavailable" pages until the next build.
    if (STATIC_EXPORT) throw new Error('Sanity request failed during the static build.', {cause: error})
    // A failed request must not masquerade as an empty CMS collection.
    // Keep upstream response details out of errors passed to the frontend.
    throw new CmsFetchError()
  }
}
