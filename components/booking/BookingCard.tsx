import {BOOKING_TITLE} from '@/lib/booking'
import styles from './BookingCard.module.css'

/** The one green call-to-action: opens the hosted Cal.com booking page in a new tab. */
export function BookingCard({href, variant = 'card'}: {href: string; variant?: 'card' | 'button'}) {
  if (variant === 'button') {
    return (
      <a className={styles.button} href={href} target="_blank" rel="noopener noreferrer">
        <CalendarIcon />
        <span>{BOOKING_TITLE}</span>
        <span className="visually-hidden"> (opens Cal.com in a new tab)</span>
      </a>
    )
  }

  return (
    <a className={styles.card} href={href} target="_blank" rel="noopener noreferrer">
      <span className={styles.icon} aria-hidden="true"><CalendarIcon /></span>
      <span className={styles.text}>
        <span className={styles.title}>{BOOKING_TITLE}</span>
        <span className={styles.meta}>30 Minutes | Online | Google Meet</span>
      </span>
      <ArrowIcon />
      <span className="visually-hidden"> (opens Cal.com in a new tab)</span>
    </a>
  )
}

export function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.75h17M8 3v4M16 3v4M8.5 14l2.25 2.25L15.5 12" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg className={styles.arrow} viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  )
}
