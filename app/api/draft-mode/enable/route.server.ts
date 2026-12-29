import {defineEnableDraftMode} from 'next-sanity/draft-mode'
import {client} from '@/sanity/lib/client'

// Enabled only through Sanity's Presentation tool, which creates a short-lived
// signed secret. The Viewer token stays on the server and validates that secret.
const readToken = process.env.SERVICES_SANITY_READ_TOKEN?.trim()

const enable = readToken
  ? defineEnableDraftMode({client: client.withConfig({token: readToken, useCdn: false})})
  : null

export async function GET(request: Request): Promise<Response> {
  if (!enable) {
    return new Response('Draft preview is not configured.', {
      status: 503,
      headers: {'Cache-Control': 'no-store'},
    })
  }
  return enable.GET(request)
}
