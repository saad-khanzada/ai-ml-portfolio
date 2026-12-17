import type {Metadata} from 'next'
import type {ReactNode} from 'react'
import {getPageMetadata} from '@/lib/metadata'
import {getProfile} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {BOOKING_TITLE, bookingHref} from '@/lib/booking'
import {emailHref, whatsappHref} from '@/lib/contact'
import {BookingCard} from '@/components/booking/BookingCard'
import styles from './Book.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/book',
    title: BOOKING_TITLE,
    description:
      'Book a free 30-minute online call on Google Meet to look at your current process and find what could be automated with AI or n8n.',
  })
}

export default async function BookPage() {
  // The page still works without the CMS: the booking link has a fixed default.
  let profile: Awaited<ReturnType<typeof getProfile>> = null
  try {
    profile = await getProfile()
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
  }

  const booking = bookingHref(profile?.bookingUrl)
  const whatsapp = whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage)
  const mail = emailHref(profile?.email)

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <div className={styles.page}>
        <p className={"site-label " + styles.label}>Book a call</p>
        <h1 className={'site-heading ' + styles.title}>{BOOKING_TITLE}</h1>
        <p className={styles.lead}>
          For business owners and teams who handle leads, inquiries or repeated admin work by hand.
          We&apos;ll go through your current process together and find the steps that could be
          automated with AI or n8n.
        </p>

        <ul className={styles.details} aria-label="Call details">
          <Detail icon={<ClockIcon />}>30 minutes</Detail>
          <Detail icon={<GlobeIcon />}>Online</Detail>
          <Detail icon={<VideoIcon />}>Google Meet</Detail>
          <Detail icon={<TagIcon />}>Free</Detail>
        </ul>

        <div className={styles.cover}>
          <h2 className={styles.coverTitle}>What we&apos;ll cover</h2>
          <ul>
            <li>How leads, messages or tasks move through your process today</li>
            <li>Which steps are repetitive, slow or easy to miss</li>
            <li>What could be automated, and what is better left to a person</li>
          </ul>
        </div>

        <div className={styles.action}>
          <BookingCard href={booking} variant="button" />
          <p className={styles.note}>You&apos;ll choose a time that suits you on Cal.com.</p>
          {(whatsapp || mail) && (
            <p className={styles.alt}>
              Prefer to message?{' '}
              {whatsapp && (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                  WhatsApp<span className="visually-hidden"> (opens WhatsApp in a new tab)</span>
                </a>
              )}
              {whatsapp && mail && ' or '}
              {mail && <a href={mail}>Email</a>}
            </p>
          )}
        </div>
      </div>
    </main>
  )
}

function Detail({icon, children}: {icon: ReactNode; children: ReactNode}) {
  return (
    <li>
      <span aria-hidden="true">{icon}</span>
      {children}
    </li>
  )
}

function Svg({children}: {children: ReactNode}) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
  )
}
function ClockIcon() {
  return <Svg><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>
}
function GlobeIcon() {
  return <Svg><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17" /></Svg>
}
function VideoIcon() {
  return <Svg><rect x="3" y="6.5" width="12.5" height="11" rx="2.5" /><path d="m15.5 10.5 5.5-3v9l-5.5-3" /></Svg>
}
function TagIcon() {
  return <Svg><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.1 6.1a1.5 1.5 0 0 1-2.1 0Z" /><circle cx="8" cy="8" r="1.3" /></Svg>
}
