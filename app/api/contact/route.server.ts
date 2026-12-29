import {handleContact} from '@/lib/contact/handleContact'

// Used where the site runs on a Next.js server (local and Vercel previews).
// On Cloudflare Pages, functions/api/contact.ts does the same job.
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export function POST(request: Request) {
  return handleContact(request)
}
