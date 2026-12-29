import {revalidatePath, revalidateTag} from 'next/cache'
import {NextResponse, type NextRequest} from 'next/server'
import {parseBody} from 'next-sanity/webhook'
import {ARTICLES_TAG} from '@/sanity/lib/preview'

type WebhookBody = {_type?: string; slug?: string | {current?: string} | null}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const ARTICLE_TYPES = new Set(['blogPost', 'articleCategory'])

function json(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, {status, headers: {'Cache-Control': 'no-store'}})
}

/**
 * Sanity GROQ webhook target. Requests must carry a valid signature made with
 * SANITY_REVALIDATE_SECRET; anything else is rejected before any cache work.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim()
  if (!secret) return json({ok: false, message: 'Revalidation is not configured.'}, 503)

  let parsed: Awaited<ReturnType<typeof parseBody<WebhookBody>>>
  try {
    parsed = await parseBody<WebhookBody>(request, secret, true)
  } catch {
    return json({ok: false, message: 'Invalid request.'}, 400)
  }

  if (parsed.isValidSignature !== true) return json({ok: false, message: 'Invalid signature.'}, 401)

  const type = parsed.body?._type
  if (!type || !ARTICLE_TYPES.has(type)) return json({ok: true, revalidated: false}, 200)

  const rawSlug = typeof parsed.body?.slug === 'string' ? parsed.body.slug : parsed.body?.slug?.current
  const slug = rawSlug && rawSlug.length <= 96 && SLUG.test(rawSlug) ? rawSlug : null

  // Expire tagged article data immediately, then the pages that render it.
  revalidateTag(ARTICLES_TAG, {expire: 0})
  revalidatePath('/articles')
  revalidatePath('/(site)/articles/[slug]', 'page')
  revalidatePath('/(site)/articles/category/[slug]', 'page')
  revalidatePath('/(site)/articles/page/[page]', 'page')
  revalidatePath('/(site)/services/[slug]', 'page')
  if (slug && type === 'blogPost') revalidatePath('/articles/' + slug)
  revalidatePath('/')
  revalidatePath('/sitemap.xml')

  return json({ok: true, revalidated: true, type}, 200)
}

export function GET() {
  return json({ok: false, message: 'Method not allowed.'}, 405)
}
