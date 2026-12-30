import {BookingLink} from '@/components/booking/BookingLink'
import {BOOKING_LABEL, type Booking} from '@/lib/booking'
import styles from './BookingCard.module.css'

const COVERED = [
  'How leads, messages or tasks move through your business today',
  'Which steps are repeated, slow or easy to miss',
  'What is worth automating, and what is better left to a person',
]

/** The main action of the Contact page. */
export function BookingCard({booking, name}: {booking: Booking; name: string}) {
  return (
    <section className={styles.card} aria-labelledby="booking-heading">
      <div className={styles.intro}>
        <h2 id="booking-heading">{BOOKING_LABEL}</h2>
        <p>You speak with {name} directly. If automation is not the answer, we say so.</p>
      </div>
      <ul className={styles.details} aria-label="About the call">
        {booking.details.map((detail) => <li key={detail}>{detail}</li>)}
      </ul>
      <div className={styles.action}>
        <BookingLink href={booking.href} className={'site-button site-button-primary ' + styles.button}>
          Choose a time
        </BookingLink>
        {booking.provider && <p>Opens our calendar on {booking.provider}</p>}
      </div>
      <div className={styles.covered}>
        <h3>What we look at together</h3>
        <ul>
          {COVERED.map((item) => (
            <li key={item}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.25"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
