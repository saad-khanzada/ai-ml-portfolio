import type {PROFILE_QUERY_RESULT} from '@/types/sanity.generated'
import {BookingLink} from '@/components/booking/BookingLink'
import {BOOKING_LABEL, getBooking} from '@/lib/booking'
import {ButtonLink} from '@/components/ui/Button'
import {AutomationEcosystem} from '@/components/home/AutomationEcosystem'
import styles from './Hero.module.css'

const DEFAULT_LABEL = 'Business Automation'
const DEFAULT_HEADLINE = 'Inquiries, automated.'
const DEFAULT_SUBHEADLINE =
  'Automation for the work that happens after a lead arrives, and beyond.'

/** Text after the headline's final comma is shown in the accent colour. */
function splitHeadline(headline: string): [string, string | null] {
  const index = headline.lastIndexOf(',')
  if (index < 1 || index >= headline.length - 1) return [headline, null]
  return [headline.slice(0, index + 1), headline.slice(index + 1)]
}

export function Hero({profile}: {profile: PROFILE_QUERY_RESULT}) {
  const label = profile?.heroLabel?.trim() || DEFAULT_LABEL
  const headline = profile?.heroHeadline?.trim() || DEFAULT_HEADLINE
  const subheadline = profile?.heroSubheadline?.trim() || DEFAULT_SUBHEADLINE
  const booking = getBooking(profile)
  const [lead, accent] = splitHeadline(headline)

  return (
    <section aria-labelledby="hero-heading" className={'site-container ' + styles.hero}>
      <div className={styles.content}>
        <p className={styles.label}>
          <span className={styles.labelDot} aria-hidden="true" />
          {label}
        </p>
        <h1 id="hero-heading" className={'site-heading ' + styles.headline}>
          {lead}
          {accent && <span className={styles.accent}>{accent}</span>}
        </h1>
        <p className={styles.subheadline}>{subheadline}</p>
        <div className={styles.actions}>
          {booking ? (
            <BookingLink href={booking.href}>{BOOKING_LABEL}</BookingLink>
          ) : (
            <ButtonLink href="/contact">
              Talk to us about your leads <span aria-hidden="true">{'→'}</span>
            </ButtonLink>
          )}
          <ButtonLink href="/projects" variant="secondary">See our work</ButtonLink>
        </div>
      </div>
      <div className={styles.visual}>
        <AutomationEcosystem />
      </div>
    </section>
  )
}
