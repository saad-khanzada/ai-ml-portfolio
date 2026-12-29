import {createHash} from 'node:crypto'
import {MIN_FILL_MS, normalizeContactInput, TRAP_FIELD, validateContactInput} from '@/lib/contactForm'
import {inquiryRecipient, isMailConfigured, sendMail} from '@/lib/email/send'
import {customerConfirmation, inquiryNotification, submittedAt} from '@/lib/email/contactEmails'

const MAX_BODY_BYTES = 10_000
const RATE_WINDOW_MS = 15 * 60_000
const RATE_MAX = 5
const DUPLICATE_WINDOW_MS = 10 * 60_000
// Marked messages are delivered too, but a flood must not use up the mailbox limit.
const SUSPECT_WINDOW_MS = 60 * 60_000
const SUSPECT_MAX = 20

// Best-effort, per-server-instance memory. Serverless instances may be
// recycled or run in parallel, so this limits bursts rather than guaranteeing
// a global quota; Gmail's own daily sending limit is the final backstop.
const attempts = new Map<string, number[]>()
const recent = new Map<string, {time: number; confirmed: boolean}>()
let suspects: number[] = []

function json(body: object, status = 200) {
  return Response.json(body, {status, headers: {'Cache-Control': 'no-store'}})
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = request.headers.get('cf-connecting-ip') || forwarded || request.headers.get('x-real-ip') || 'unknown'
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

function findDuplicate(fingerprint: string, now: number) {
  for (const [key, entry] of recent) if (now - entry.time > DUPLICATE_WINDOW_MS) recent.delete(key)
  return recent.get(fingerprint)
}

/** Why a message looks automated, or null. A person can trigger these rules too. */
function suspicion(raw: Record<string, unknown>): string | null {
  const trap = raw[TRAP_FIELD]
  if (typeof trap === 'string' && trap.trim() !== '') {
    return `the hidden field was filled in with "${trap.trim().slice(0, 80)}"`
  }
  const openFor = raw.openForMs
  if (typeof openFor !== 'number' || !Number.isFinite(openFor)) return 'the time on the page is missing'
  if (openFor < MIN_FILL_MS) return `it was sent after ${(openFor / 1000).toFixed(1)} seconds`
  return null
}

function tooManySuspects(now: number): boolean {
  suspects = suspects.filter((time) => now - time < SUSPECT_WINDOW_MS)
  suspects.push(now)
  return suspects.length > SUSPECT_MAX
}

/** The whole contact form logic. Uses only standard Request/Response, so it runs on Node.js and Cloudflare. */
export async function handleContact(request: Request): Promise<Response> {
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
  const duplicate = findDuplicate(fingerprint, now)
  if (duplicate) {
    return json({ok: true, duplicate: true, confirmationSent: duplicate.confirmed})
  }

  const recipient = inquiryRecipient()
  if (!isMailConfigured() || !recipient) {
    return json({ok: false, error: 'not-configured'}, 503)
  }

  // A suspicious message is marked and delivered, never dropped: a returning
  // customer with autofill can look like a bot. If there are too many, the
  // visitor sees an error with other ways to reach us instead of a false success.
  const suspect = suspicion(raw)
  if (suspect && tooManySuspects(now)) {
    console.warn('[contact] Suspicious message not delivered, hourly limit reached')
    return json({ok: false, error: 'send-failed'}, 503)
  }

  // 1. Notify the business. Without this, nothing is confirmed to the visitor.
  const notification = inquiryNotification(input, submittedAt(new Date(now)), suspect)
  const notified = await sendMail({
    to: recipient,
    replyTo: input.email,
    ...notification,
  })
  if (!notified.ok) {
    console.error('[contact] Inquiry notification failed:', notified.reason)
    return json({ok: false, error: 'send-failed'}, 502)
  }
  recent.set(fingerprint, {time: now, confirmed: false})

  // 2. Confirm to the visitor only after the inquiry was accepted for delivery.
  // Never for suspicious messages: a bot may have typed a stranger's address.
  if (suspect) return json({ok: true, confirmationSent: false})
  const confirmation = await sendMail({to: input.email, ...customerConfirmation(input)})
  if (!confirmation.ok) {
    console.error('[contact] Confirmation email failed:', confirmation.reason)
  }
  recent.set(fingerprint, {time: now, confirmed: confirmation.ok})

  return json({ok: true, confirmationSent: confirmation.ok})
}
