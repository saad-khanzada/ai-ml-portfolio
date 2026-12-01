'use client'

import {useEffect, useRef, useState, type FormEvent} from 'react'
import {
  CONTACT_LIMITS,
  normalizeContactInput,
  validateContactInput,
  type ContactErrors,
  type ContactField,
} from '@/lib/contactForm'
import styles from './ContactForm.module.css'

type Status =
  | {state: 'idle'}
  | {state: 'submitting'}
  | {state: 'success'; email: string; confirmationSent: boolean}
  | {state: 'error'; message: string}

type ContactFormProps = {
  inquiryTypes: string[]
  fallbackEmail: string | null
  whatsappHref: string | null
}

const FIELD_ORDER: ContactField[] = ['name', 'email', 'phone', 'inquiryType', 'message']

export function ContactForm({inquiryTypes, fallbackEmail, whatsappHref}: ContactFormProps) {
  const [status, setStatus] = useState<Status>({state: 'idle'})
  const [errors, setErrors] = useState<ContactErrors>({})
  const startedAt = useRef(0)
  const formRef = useRef<HTMLFormElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  function directContact() {
    const parts = []
    if (fallbackEmail) parts.push('email us at ' + fallbackEmail)
    if (whatsappHref) parts.push('message us on WhatsApp')
    return parts.length ? ' You can also ' + parts.join(' or ') + '.' : ''
  }

  function focusFirstError(fieldErrors: ContactErrors) {
    const first = FIELD_ORDER.find((field) => fieldErrors[field])
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status.state === 'submitting') return

    const data = Object.fromEntries(new FormData(event.currentTarget))
    const input = normalizeContactInput(data)
    const fieldErrors = validateContactInput(input)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) {
      focusFirstError(fieldErrors)
      return
    }

    setStatus({state: 'submitting'})
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...input, website: data.website ?? '', startedAt: startedAt.current}),
      })
      const result = await response.json().catch(() => ({})) as {
        ok?: boolean
        error?: string
        fieldErrors?: ContactErrors
        confirmationSent?: boolean
      }

      if (response.ok && result.ok) {
        setStatus({state: 'success', email: input.email, confirmationSent: result.confirmationSent !== false})
        formRef.current?.reset()
        requestAnimationFrame(() => statusRef.current?.focus())
        return
      }

      if (result.error === 'validation' && result.fieldErrors) {
        setErrors(result.fieldErrors)
        focusFirstError(result.fieldErrors)
        setStatus({state: 'idle'})
        return
      }

      const message = result.error === 'rate-limited'
        ? 'Too many attempts in a short time. Please wait a few minutes and try again.'
        : result.error === 'not-configured'
          ? 'Our contact form is not accepting messages yet.' + directContact()
          : "We couldn't send your message just now. Please try again in a moment." + directContact()
      setStatus({state: 'error', message})
    } catch {
      setStatus({
        state: 'error',
        message: 'Your message could not be sent. Please check your connection and try again.' + directContact(),
      })
    }
  }

  if (status.state === 'success') {
    return (
      <div ref={statusRef} tabIndex={-1} className={styles.success} role="status">
        <span className={styles.successIcon} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6.5 12.5 3.5 3.5 7.5-8" /></svg>
        </span>
        <h2>Thank you, your message is on its way.</h2>
        <p>
          {status.confirmationSent
            ? <>We&apos;ve sent a confirmation to <strong>{status.email}</strong>. We will reply as soon as possible.</>
            : <>We&apos;ve received your inquiry and will reply to <strong>{status.email}</strong>. The confirmation email could not be sent, so please check that address is correct.</>}
        </p>
        <button type="button" className="site-button site-button-secondary" onClick={() => setStatus({state: 'idle'})}>
          Send another message
        </button>
      </div>
    )
  }

  const submitting = status.state === 'submitting'

  function fieldProps(field: ContactField) {
    return {
      id: 'contact-' + field,
      name: field,
      'aria-invalid': errors[field] ? true : undefined,
      'aria-describedby': errors[field] ? 'contact-' + field + '-error' : undefined,
      onChange: () => {
        if (errors[field]) setErrors((current) => ({...current, [field]: undefined}))
      },
    }
  }

  function errorText(field: ContactField) {
    return errors[field]
      ? <p id={'contact-' + field + '-error'} className={styles.error}>{errors[field]}</p>
      : null
  }

  return (
    <form ref={formRef} className={styles.form} onSubmit={onSubmit} noValidate aria-busy={submitting}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="contact-name">Name <span className={styles.required} aria-hidden="true">*</span></label>
          <input {...fieldProps('name')} type="text" autoComplete="name" required maxLength={CONTACT_LIMITS.name.max} placeholder="Your name" />
          {errorText('name')}
        </div>
        <div className={styles.field}>
          <label htmlFor="contact-email">Email <span className={styles.required} aria-hidden="true">*</span></label>
          <input {...fieldProps('email')} type="email" autoComplete="email" inputMode="email" required maxLength={CONTACT_LIMITS.email.max} placeholder="you@company.com" />
          {errorText('email')}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="contact-phone">Phone <span className={styles.optional}>(optional)</span></label>
          <input {...fieldProps('phone')} type="tel" autoComplete="tel" inputMode="tel" maxLength={CONTACT_LIMITS.phone.max} placeholder="+92 300 1234567" />
          {errorText('phone')}
        </div>
        {inquiryTypes.length > 0 && (
          <div className={styles.field}>
            <label htmlFor="contact-inquiryType">What can we help with? <span className={styles.optional}>(optional)</span></label>
            <select {...fieldProps('inquiryType')} defaultValue="">
              <option value="">Choose a topic</option>
              {inquiryTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              <option value="Something else">Something else</option>
            </select>
            {errorText('inquiryType')}
          </div>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="contact-message">Message <span className={styles.required} aria-hidden="true">*</span></label>
        <textarea {...fieldProps('message')} rows={5} required maxLength={CONTACT_LIMITS.message.max}
          placeholder="Tell us how inquiries reach you today and where they get stuck." />
        {errorText('message')}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className={styles.note}><span aria-hidden="true">*</span> Required. We only use your details to reply to your inquiry.</p>

      <button type="submit" className={'site-button site-button-primary ' + styles.submit} disabled={submitting}>
        {submitting ? 'Sending…' : 'Send message'}
      </button>

      <div className={styles.statusArea} aria-live="polite">
        {status.state === 'error' && <p className={styles.formError} role="alert">{status.message}</p>}
      </div>
    </form>
  )
}
