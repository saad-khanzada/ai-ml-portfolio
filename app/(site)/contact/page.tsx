import type {Metadata} from 'next'
import type {ReactNode} from 'react'
import {BookingCard} from '@/components/booking/BookingCard'
import {ContactForm} from '@/components/contact/ContactForm'
import {CopyEmailButton} from '@/components/contact/CopyEmailButton'
import {safeContentUrl} from '@/components/content/RichText'
import {FacebookIcon, InstagramIcon, LinkedInIcon, TikTokIcon, WhatsAppIcon} from '@/components/icons/BrandIcons'
import {CmsUnavailable} from '@/components/info/CmsUnavailable'
import {getBooking} from '@/lib/booking'
import {emailHref, formatPhone, safeHttpsUrl, whatsappHref} from '@/lib/contact'
import {getPageMetadata} from '@/lib/metadata'
import {getProfile} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import styles from './Contact.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/contact',
    title: 'Contact',
    description: 'Book a free call, send us a message or chat on WhatsApp to discuss automating how your business handles leads, follow-ups and inquiries.',
  })
}

// Public location only; the street address, phase and landmark are never shown.
const LOCATION = 'Ghori Town, Islamabad, Pakistan'

const NEXT_STEPS = [
  'A person reads your message, not a chatbot.',
  'We answer by email, often with a question or two about how things run today.',
  'If it makes sense for both sides, we agree on a call.',
]

export default async function ContactPage() {
  let profile: Awaited<ReturnType<typeof getProfile>>
  try {
    profile = await getProfile()
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return <CmsUnavailable title="Contact" href="/contact" />
  }

  const booking = getBooking(profile)
  const whatsapp = whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage)
  const phone = formatPhone(profile?.whatsappNumber)
  const phoneDigits = profile?.whatsappNumber?.replace(/[^\d+]/g, '')
  const email = profile?.email?.trim() || null
  const mail = emailHref(email)

  // The switch in Site Settings hides the link without deleting the address.
  const tiktok = profile?.showTiktok === false ? null : safeHttpsUrl(profile?.tiktokUrl)
  const socials = [
    {key: 'facebook', label: 'Facebook', href: safeHttpsUrl(profile?.facebookUrl), icon: <FacebookIcon />},
    {key: 'instagram', label: 'Instagram', href: safeHttpsUrl(profile?.instagramUrl), icon: <InstagramIcon />},
    {key: 'linkedin', label: 'LinkedIn', href: safeContentUrl(profile?.linkedinUrl), icon: <LinkedInIcon />},
    {key: 'tiktok', label: 'TikTok', href: tiktok, icon: <TikTokIcon />},
  ].filter((social) => social.href)

  return (
    // data-contact-page hides the Contact column of the footer: the same details are just above it.
    <main id="main-content" tabIndex={-1} className={'site-container ' + styles.page} data-contact-page>
      <div className={styles.layout} data-booking={booking ? 'true' : undefined}>
        <header className={styles.header}>
          <h1 className={'site-heading ' + styles.title}>Let&apos;s talk about your business</h1>
          <p>
            {booking
              ? 'Choose a time for a short call, or write to us. Both reach the same person.'
              : 'A few lines are enough. Describe one real case, and we can answer more precisely.'}
          </p>
        </header>

        {booking && (
          <div className={styles.booking}>
            <BookingCard booking={booking} name={profile?.name?.trim() || 'Saad Kabeer'} />
          </div>
        )}

        <section className={styles.write} aria-labelledby="write-heading">
          <div className={styles.writeIntro}>
            <h2 id="write-heading">{booking ? 'Prefer to write?' : 'Send us a message'}</h2>
            {booking && <p>A few lines about one real case are enough.</p>}
          </div>
          <ContactForm fallbackEmail={email} whatsappHref={whatsapp} />
        </section>
      </div>

      <section className={styles.next} aria-labelledby="contact-next-heading">
        <h2 id="contact-next-heading">After you send a message</h2>
        <ol>{NEXT_STEPS.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>

      <section className={styles.direct} aria-labelledby="contact-direct-heading">
        <h2 id="contact-direct-heading" className="visually-hidden">Contact details</h2>
        <dl>
          {mail && email && (
            <Detail term="Email">
              {/* A mail link on phones; on computers, where it often opens nothing, the Gmail website. */}
              <a className={styles.onTouch} href={mail}>{email}</a>
              <a className={styles.onPointer} href={'https://mail.google.com/mail/?view=cm&fs=1&to=' + email}
                target="_blank" rel="noopener noreferrer" title="Opens Gmail in a new tab">
                {email}<span className="visually-hidden"> (opens Gmail in a new tab)</span>
              </a>
              <CopyEmailButton email={email} />
            </Detail>
          )}
          {phone && phoneDigits && (
            <Detail term="WhatsApp and phone">
              <a href={'tel:' + phoneDigits}>{phone}</a>
              {whatsapp && (
                <a className={styles.chat} href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon /> Chat<span className="visually-hidden"> on WhatsApp (opens in a new tab)</span>
                </a>
              )}
            </Detail>
          )}
          <Detail term="Location"><span>{LOCATION}</span></Detail>
        </dl>
        {socials.length > 0 && (
          <ul className={styles.socials} aria-label="Social profiles">
            {socials.map((social) => (
              <li key={social.key}>
                <a href={social.href!} target="_blank" rel="noopener noreferrer"
                  aria-label={social.label + ' (opens in a new tab)'} title={social.label}>
                  {social.icon}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

function Detail({term, children}: {term: string; children: ReactNode}) {
  return <div><dt>{term}</dt><dd>{children}</dd></div>
}
