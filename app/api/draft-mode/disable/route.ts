import {draftMode} from 'next/headers'
import {NextResponse, type NextRequest} from 'next/server'

/** Turns off Draft Mode and returns to a same-site path only. */
export async function GET(request: NextRequest) {
  ;(await draftMode()).disable()
  const target = request.nextUrl.searchParams.get('redirect') ?? '/'
  const safe = target.startsWith('/') && !target.startsWith('//') && !target.includes('\\')
    ? target
    : '/'
  return NextResponse.redirect(new URL(safe, request.url), {
    headers: {'Cache-Control': 'no-store'},
  })
}
