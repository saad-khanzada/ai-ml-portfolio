// Meeting booking. The link opens the hosted Cal.com page in a new tab; there is
// no booking backend or embed. "Booking page URL" in Site Settings overrides the
// default below when it holds a valid https Cal.com link.
import {safeHttpsUrl} from '@/lib/contact'

export const DEFAULT_BOOKING_URL = 'https://cal.com/saad-kabeer-wxyprv/ai-automation-audit-call'

export const BOOKING_TITLE = 'Book a Free AI Automation Audit Call'
export const BOOKING_DETAILS = ['30 minutes', 'Online', 'Google Meet', 'Free'] as const

export function bookingHref(cmsUrl?: string | null): string {
  const url = safeHttpsUrl(cmsUrl)
  if (url && new URL(url).hostname.endsWith('cal.com')) return url
  return DEFAULT_BOOKING_URL
}
