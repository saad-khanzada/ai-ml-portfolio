import {createHash} from 'node:crypto'
import {normalizeContactInput, validateContactInput} from '@/lib/contactForm'
import {inquiryRecipient, isMailConfigured, sendMail} from '@/lib/email/send'
import {customerConfirmation, inquiryNotification, submittedAt} from '@/lib/email/contactEmails'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 10_000
const MIN_FILL_MS = 3_000
const RATE_WINDOW_MS = 15 * 60_000
const RATE_MAX = 5
const DUPLICATE_WINDOW_MS = 10 * 60_000

// Best-effort, per-server-instance memory. Serverless instances may be
// recycled or run in parallel, so this limits bursts rather than guaranteeing
// a global quota; Gmail's own daily sending limit is the final backstop.
const attempts = new Map<string, number[]>()
const recent = new Map<string, number>()

function json(body: object, status = 200) {
  return Response.json(body, {status, headers: {'Cache-Control': 'no-store'}})
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = forwarded || request.headers.get('x-real-ip') || 'unknown'
  // Store only a hash, not the visitor's IP address.
  return createHash('sha256').update(ip).digest('hex').slice(0, 32)
}

function rateLimited(key: string, now: number): boolean {
  const list = (attempts.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS)
  list.push(now)
  attempts.set(key, list)
  if (attempts.size > 5_000) attempts.clear()
  return list.length > RATE_MAX
}

function isDuplicate(fingerprint: string, now: number): boolean {
  for (const [key, time] of recent) if (now - time > DUPLICATE_WINDOW_MS) recent.delete(key)
  return recent.has(fingerprint)
}

export async function POST(request: Request) {
  const now = Date.now()

  const type = request.headers.get('content-type') ?? ''
  if (!type.includes('application/json')) {
    return json({ok: false, error: 'invalid-request'}, 415)
  }
  const length = Number(request.headers.get('content-length') ?? 0)
  if (length > MAX_BODY_BYTES) return json({ok: false, error: 'too-large'}, 413)

  let raw: Record<string, unknown>
  try {
    const body = await request.text()
    if (body.length > MAX_BODY_BYTES) return json({ok: false, error: 'too-large'}, 413)
    raw = JSON.parse(body)
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('shape')
  } catch {
    return json({ok: false, error: 'invalid-request'}, 400)
  }

  // Spam signals: a filled hidden field or an implausibly fast submission.
  // Respond as if accepted so bots learn nothing, but send no email.
  const honeypot = typeof raw.website === 'string' && raw.website.trim() !== ''
  const startedAt = Number(raw.startedAt)
  const tooFast = !Number.isFinite(startedAt) || now - startedAt < MIN_FILL_MS
  if (honeypot || tooFast) return json({ok: true, confirmationSent: true})

  if (rateLimited(clientKey(request), now)) {
    return json({ok: false, error: 'rate-limited'}, 429)
  }

  const input = normalizeContactInput(raw)
  const errors = validateContactInput(input)
  if (Object.keys(errors).length > 0) {
    return json({ok: false, error: 'validation', fieldErrors: errors}, 422)
  }

  const fingerprint = createHash('sha256')
    .update(input.email + '\n' + input.message)
    .digest('hex')
  if (isDuplicate(fingerprint, now)) {
    return json({ok: true, duplicate: true, confirmationSent: true})
  }

  const recipient = inquiryRecipient()
  if (!isMailConfigured() || !recipient) {
    return json({ok: false, error: 'not-configured'}, 503)
  }

  // 1. Notify the business. Without this, nothing is confirmed to the visitor.
  const notification = inquiryNotification(input, submittedAt(new Date(now)))
  const notified = await sendMail({
    to: recipient,
    replyTo: input.email,
    ...notification,
  })
  if (!notified.ok) {
    console.error('[contact] Inquiry notification failed:', notified.reason)
    return json({ok: false, error: 'send-failed'}, 502)
  }
  recent.set(fingerprint, now)

  // 2. Confirm to the visitor only after the inquiry was accepted for delivery.
  const confirmation = await sendMail({to: input.email, ...customerConfirmation(input)})
  if (!confirmation.ok) {
    console.error('[contact] Confirmation email failed:', confirmation.reason)
  }

  return json({ok: true, confirmationSent: confirmation.ok})
}
