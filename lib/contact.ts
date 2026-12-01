// Builds safe contact links from CMS values. Every helper returns null for
// missing or malformed input so callers can hide the related button.

const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Saad, I found your website and would like to discuss automating how we handle leads and inquiries.'

export function whatsappHref(
  number?: string | null,
  message?: string | null,
): string | null {
  const digits = number?.replace(/[\s()+-]/g, '')
  if (!digits || !/^[1-9]\d{7,14}$/.test(digits)) return null
  const text = message?.trim() || DEFAULT_WHATSAPP_MESSAGE
  return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text)
}

export function formatPhone(number?: string | null): string | null {
  const digits = number?.replace(/[\s()+-]/g, '')
  if (!digits || !/^[1-9]\d{7,14}$/.test(digits)) return null
  // Pakistan mobile numbers: +92 3XX XXXXXXX; other numbers keep plain grouping.
  if (digits.startsWith('92') && digits.length === 12) {
    return '+92 ' + digits.slice(2, 5) + ' ' + digits.slice(5)
  }
  return '+' + digits
}

export function emailHref(email?: string | null): string | null {
  const address = email?.trim()
  return address && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
    ? 'mailto:' + address
    : null
}

export function safeHttpsUrl(value?: string | null): string | null {
  if (!value?.trim()) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}
