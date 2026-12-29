// Contact form rules shared by the browser form and the server route,
// so both sides validate identically. The server is the source of truth.

export const CONTACT_LIMITS = {
  name: {min: 2, max: 100},
  email: {max: 254},
  phone: {max: 30},
  inquiryType: {max: 100},
  message: {min: 10, max: 3000},
} as const

/** Hidden trap field. The name says nothing, so browser autofill leaves it alone. */
export const TRAP_FIELD = 'contact_check'

/** Below this time a submission is marked as possible spam, never dropped. */
export const MIN_FILL_MS = 3_000

export type ContactInput = {
  name: string
  email: string
  phone: string
  inquiryType: string
  message: string
}

export type ContactField = keyof ContactInput
export type ContactErrors = Partial<Record<ContactField, string>>

const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/
const PHONE_PATTERN = /^[+\d\s().-]{6,30}$/
// Control characters (except tab/newline in the message) are never valid input.
const CONTROL_CHARS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function normalizeContactInput(raw: Record<string, unknown>): ContactInput {
  return {
    name: text(raw.name).replace(/\s+/g, ' '),
    email: text(raw.email).toLowerCase(),
    phone: text(raw.phone),
    inquiryType: text(raw.inquiryType),
    message: text(raw.message).replace(/\r\n?/g, '\n'),
  }
}

export function validateContactInput(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {}
  const {name, email, phone, inquiryType, message} = input

  if (!name) errors.name = 'Please enter your name.'
  else if (name.length < CONTACT_LIMITS.name.min || name.length > CONTACT_LIMITS.name.max ||
    CONTROL_CHARS.test(name)) errors.name = 'Please enter a valid name (2–100 characters).'

  if (!email) errors.email = 'Please enter your email address.'
  else if (email.length > CONTACT_LIMITS.email.max || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }

  if (phone && (phone.length > CONTACT_LIMITS.phone.max || !PHONE_PATTERN.test(phone))) {
    errors.phone = 'Please enter a valid phone number, or leave it empty.'
  }

  if (inquiryType && (inquiryType.length > CONTACT_LIMITS.inquiryType.max ||
    CONTROL_CHARS.test(inquiryType))) errors.inquiryType = 'Please choose a valid option.'

  if (!message) errors.message = 'Please tell us a little about your inquiry.'
  else if (message.length < CONTACT_LIMITS.message.min) {
    errors.message = 'Please add a little more detail (at least 10 characters).'
  } else if (message.length > CONTACT_LIMITS.message.max) {
    errors.message = 'Please keep your message under 3,000 characters.'
  } else if (CONTROL_CHARS.test(message)) {
    errors.message = 'Your message contains unsupported characters.'
  }

  return errors
}
