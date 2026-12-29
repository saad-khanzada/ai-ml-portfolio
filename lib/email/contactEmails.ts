// Server code only: never import this file from a client component.
// (No 'server-only' import here, because Cloudflare Functions cannot load it.)
import type {ContactInput} from '@/lib/contactForm'
import {SITE_HOST, SITE_ORIGIN} from '@/lib/site'

const SITE_URL = SITE_ORIGIN + '/'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Subjects and headers must never contain line breaks from user input.
function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').slice(0, 100)
}

function layout(body: string): string {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f7f6f2;font-family:Arial,Helvetica,sans-serif;color:#16181d">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e6e4de;border-radius:12px;padding:28px">${body}</div>
</body></html>`
}

export function submittedAt(date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Karachi',
  }).format(date) + ' (PKT)'
}

export function inquiryNotification(input: ContactInput, when: string, suspect: string | null = null) {
  const warning = suspect
    ? `Possible spam: ${suspect}. No confirmation was sent to the sender. If this is a real person, please reply.`
    : null
  const rows: [string, string][] = [
    ['Name', input.name],
    ['Email', input.email],
    ['Phone', input.phone || 'Not provided'],
    ['Inquiry type', input.inquiryType || 'Not specified'],
    ['Submitted', when],
  ]
  const text = [
    'New inquiry from the website contact form.',
    '',
    ...(warning ? [warning, ''] : []),
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Message:',
    input.message,
    '',
    'Reply to this email to respond directly to the sender.',
  ].join('\n')

  const html = layout(`
<p style="margin:0 0 16px;font-size:13px;color:#12804a">New website inquiry</p>
${warning ? `<p style="margin:0 0 16px;padding:10px 12px;font-size:13px;line-height:1.5;color:#8a5a12;background:#fbf2e2;border-radius:8px">${escapeHtml(warning)}</p>` : ''}
<table style="width:100%;border-collapse:collapse;font-size:14px">
${rows.map(([label, value]) => `<tr><td style="padding:6px 12px 6px 0;color:#6b7078;white-space:nowrap;vertical-align:top">${label}</td><td style="padding:6px 0">${escapeHtml(value)}</td></tr>`).join('')}
</table>
<p style="margin:20px 0 6px;font-size:13px;color:#6b7078">Message</p>
<div style="white-space:pre-wrap;font-size:15px;line-height:1.6;border-top:1px solid #e6e4de;padding-top:12px">${escapeHtml(input.message)}</div>
<p style="margin:24px 0 0;font-size:12px;color:#6b7078">Reply to this email to respond directly to ${escapeHtml(input.name)}.</p>`)

  return {
    subject: `${suspect ? '[Possible spam] ' : ''}New Website Inquiry — ${singleLine(input.name)}`,
    text,
    html,
  }
}

export function customerConfirmation(input: ContactInput) {
  const firstName = singleLine(input.name).split(' ')[0] || singleLine(input.name)
  const text = [
    `Hi ${firstName},`,
    '',
    'Thank you for reaching out to us.',
    '',
    "We've received your inquiry and appreciate your interest in our services. We will review your message and get back to you as soon as possible.",
    '',
    'Best regards,',
    'Saad Kabeer',
    'AI Automation & Business Process Solutions',
    SITE_URL,
  ].join('\n')

  const html = layout(`
<p style="margin:0 0 16px;font-size:15px">Hi ${escapeHtml(firstName)},</p>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6">Thank you for reaching out to us.</p>
<p style="margin:0 0 20px;font-size:15px;line-height:1.6">We&#39;ve received your inquiry and appreciate your interest in our services. We will review your message and get back to you as soon as possible.</p>
<p style="margin:0;font-size:15px;line-height:1.6">Best regards,<br><strong style="font-weight:600">Saad Kabeer</strong><br><span style="color:#6b7078">AI Automation &amp; Business Process Solutions</span><br><a href="${SITE_URL}" style="color:#12804a">${SITE_HOST}</a></p>`)

  return {
    subject: "We've Received Your Message — Saad Kabeer",
    text,
    html,
  }
}
