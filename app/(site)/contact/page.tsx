import Image from 'next/image'
import type {Metadata} from 'next'
import type {ReactNode} from 'react'
import {getPageMetadata} from '@/lib/metadata'
import {getProfile, getServices} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {getImageUrl} from '@/sanity/lib/image'
import {safeContentUrl} from '@/components/content/RichText'
import {CmsUnavailable} from '@/components/info/CmsUnavailable'
import {ContactForm} from '@/components/contact/ContactForm'
import {emailHref, formatPhone, safeHttpsUrl, whatsappHref} from '@/lib/contact'
import styles from './Contact.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/contact',
    title: 'Contact',
    description: 'Send us a message, chat on WhatsApp or email us to discuss automating how your business handles leads, follow-ups and inquiries.',
  })
}

// Public location only; a street address is never shown on the site.
const LOCATION = 'Islamabad, Pakistan'
const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Islamabad%2C%20Pakistan'
// Neutral placeholder until a Contact page image is set in Site Settings.
const PLACEHOLDER_IMAGE = '/images/contact-placeholder.webp'

export default async function ContactPage() {
  let profile: Awaited<ReturnType<typeof getProfile>>
  let services: Awaited<ReturnType<typeof getServices>> = []
  try {
    profile = await getProfile()
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return <CmsUnavailable title="Contact" href="/contact" />
  }
  try {
    services = await getServices()
  } catch (error) {
    // The form still works without the optional topic list.
    if (!(error instanceof CmsFetchError)) throw error
  }

  const whatsapp = whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage)
  const phone = formatPhone(profile?.whatsappNumber)
  const booking = safeHttpsUrl(profile?.bookingUrl)
  const email = profile?.email?.trim() || null
  const mail = emailHref(email)
  const inquiryTypes = services
    .map((service) => service.title?.trim())
    .filter((title): title is string => Boolean(title))

  const imageAlt = profile?.contactImage?.alt?.trim()
  const cmsImage = imageAlt
    ? getImageUrl(profile?.contactImage, {width: 1200, height: 1500})
    : null

  const socials = [
    {key: 'linkedin', label: 'LinkedIn', href: safeContentUrl(profile?.linkedinUrl), icon: <LinkedInIcon />},
    {key: 'facebook', label: 'Facebook', href: safeHttpsUrl(profile?.facebookUrl), icon: <FacebookIcon />},
    {key: 'instagram', label: 'Instagram', href: safeHttpsUrl(profile?.instagramUrl), icon: <InstagramIcon />},
  ].filter((social) => social.href)

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <div className={styles.layout}>
        <div className={styles.media}>
          <div className={styles.imageFrame}>
            {cmsImage && imageAlt ? (
              <Image src={cmsImage} alt={imageAlt} width={1200} height={1500} quality={85}
                sizes="(min-width: 64rem) 30rem, (min-width: 40rem) 24rem, calc(100vw - 2.5rem)" preload />
            ) : (
              <Image src={PLACEHOLDER_IMAGE} alt="" width={1200} height={1500}
                sizes="(min-width: 64rem) 30rem, (min-width: 40rem) 24rem, calc(100vw - 2.5rem)" />
            )}
          </div>
          <p className={styles.mediaIntro}>
            We help businesses and marketing agencies handle inquiries, follow-ups and everyday
            processes with dependable automation, from lead workflows to chatbots and WhatsApp.
          </p>
        </div>

        <div className={styles.main}>
          <header className={styles.header}>
            <p className="site-label">Contact</p>
            <h1 className="site-heading site-heading-lg">Let&apos;s talk about your business</h1>
            <p className={styles.intro}>
              Tell us how inquiries reach you today and what tends to slip through. We will reply
              with practical next steps.
            </p>
          </header>
          <ContactForm inquiryTypes={inquiryTypes} fallbackEmail={email} whatsappHref={whatsapp} />
        </div>
      </div>

      <section className={styles.info} aria-labelledby="contact-info-heading">
        <h2 id="contact-info-heading" className="visually-hidden">Contact information</h2>
        <ul className={styles.infoGrid}>
          <InfoItem title="Location" icon={<PinIcon />}>
            <span>{LOCATION}</span>
          </InfoItem>
          {whatsapp && phone && (
            <InfoItem title="WhatsApp" icon={<ChatIcon />}>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">{phone}</a>
            </InfoItem>
          )}
          {mail && email && (
            <InfoItem title="Email" icon={<MailIcon />}>
              <a href={mail}>{email}</a>
            </InfoItem>
          )}
          <InfoItem title="Google Maps" icon={<MapIcon />}>
            <a href={MAP_URL} target="_blank" rel="noopener noreferrer">
              View Islamabad on the map<span className="visually-hidden"> (opens Google Maps)</span>
            </a>
          </InfoItem>
        </ul>

        {(socials.length > 0 || booking) && (
          <div className={styles.extras}>
            {socials.length > 0 && (
              <ul className={styles.socials} aria-label="Social profiles">
                {socials.map((social) => (
                  <li key={social.key}>
                    <a href={social.href!} target="_blank" rel="noopener noreferrer" aria-label={social.label + ' (opens in a new tab)'}>
                      {social.icon}
                      <span>{social.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {booking && (
              <a className="site-text-link" href={booking} target="_blank" rel="noopener noreferrer">
                Prefer to talk? Book a free discovery call <span aria-hidden="true">{'↗'}</span>
              </a>
            )}
          </div>
        )}
      </section>
    </main>
  )
}

function InfoItem({title, icon, children}: {title: string; icon: ReactNode; children: ReactNode}) {
  return (
    <li>
      <span className={styles.infoIcon} aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      <p>{children}</p>
    </li>
  )
}

function Svg({children}: {children: ReactNode}) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
  )
}
function PinIcon() {
  return <Svg><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.5" /></Svg>
}
function ChatIcon() {
  return <Svg><path d="M20 12a8 8 0 0 1-11.9 7L4 20l1.1-3.9A8 8 0 1 1 20 12Z" /><path d="M9.5 9.5c0 2.5 2.5 5 5 5" /></Svg>
}
function MailIcon() {
  return <Svg><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="m4 7 8 6 8-6" /></Svg>
}
function MapIcon() {
  return <Svg><path d="m9 4-5.5 2v14L9 18l6 2 5.5-2V4L15 6 9 4Z" /><path d="M9 4v14M15 6v14" /></Svg>
}
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.83v1.5h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14v5.42h-4v-4.8c0-1.15-.02-2.62-1.6-2.62-1.6 0-1.84 1.25-1.84 2.54v4.88h-4v-11Z" />
    </svg>
  )
}
function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46h1.55V4.47A20.6 20.6 0 0 0 14.3 4.3c-2.24 0-3.8 1.37-3.8 3.88v2.32H8v3h2.5V21h3Z" />
    </svg>
  )
}
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}
