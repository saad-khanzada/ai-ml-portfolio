// The booking call. The address comes only from "Booking page URL" in Site Settings;
// while that field is empty, every booking button is hidden and Contact takes its place.
import {safeHttpsUrl} from '@/lib/contact'

export const BOOKING_LABEL = 'Book a free audit call'
export const BOOKING_LABEL_SHORT = 'Book a call'
/** Shown until "Booking details" is filled in. */
const DEFAULT_DETAILS = ['30 minutes', 'Google Meet', 'Free']

export type Booking = {
  href: string
  /** "Cal.com" when the calendar is hosted there. */
  provider: string | null
  details: string[]
}

type BookingSettings = {
  bookingUrl?: string | null
  bookingDetails?: Array<string | null> | null
}

export function getBooking(settings: BookingSettings | null | undefined): Booking | null {
  const href = safeHttpsUrl(settings?.bookingUrl)
  if (!href) return null
  const host = new URL(href).hostname
  const details = (settings?.bookingDetails ?? []).flatMap((item) => item?.trim() || [])
  return {
    href,
    provider: host === 'cal.com' || host.endsWith('.cal.com') ? 'Cal.com' : null,
    details: details.length > 0 ? details : DEFAULT_DETAILS,
  }
}
