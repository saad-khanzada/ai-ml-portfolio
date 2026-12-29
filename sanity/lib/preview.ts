import 'server-only'

import {draftMode} from 'next/headers'
import {STATIC_EXPORT} from '@/lib/site'
import {client} from './client'
import {CmsFetchError, fetchPublishedQuery} from './fetch'

/** Viewer token used only on the server for draft previews. Never expose it. */
const readToken = process.env.SERVICES_SANITY_READ_TOKEN?.trim() || undefined

export const ARTICLES_TAG = 'articles'

export function previewClient() {
  if (!readToken) throw new Error('SERVICES_SANITY_READ_TOKEN is not configured.')
  return client.withConfig({
    token: readToken,
    perspective: 'drafts',
    useCdn: false,
    stega: false,
    timeout: 10000,
  })
}

/** True only when Draft Mode is on (set by the secured enable route) and a token exists. */
export async function isPreviewEnabled(): Promise<boolean> {
  if (!readToken || STATIC_EXPORT) return false
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

/**
 * Article reads: published content for visitors (cached and tagged), or the
 * latest drafts while an editor previews in Draft Mode (never cached).
 */
export async function fetchArticleQuery<Q extends keyof SanityQueries & string>(
  query: Q,
  params: Record<string, string> = {},
): Promise<SanityQueries[Q]> {
  if (await isPreviewEnabled()) {
    try {
      return await previewClient().fetch<SanityQueries[Q]>(query, params, {cache: 'no-store'})
    } catch {
      throw new CmsFetchError()
    }
  }
  return fetchPublishedQuery(query, params, {tags: [ARTICLES_TAG]})
}
