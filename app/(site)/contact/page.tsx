import Image from 'next/image'
import type {Metadata} from 'next'
import type {ReactNode} from 'react'
import {getPageMetadata} from '@/lib/metadata'
import {getProfile} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {getImageUrl} from '@/sanity/lib/image'
import {safeContentUrl} from '@/components/content/RichText'
import {CmsUnavailable} from '@/components/info/CmsUnavailable'
import {ContactForm} from '@/components/contact/ContactForm'
import {CopyEmailButton} from '@/components/contact/CopyEmailButton'
import {emailHref, formatPhone, safeHttpsUrl, whatsappHref} from '@/lib/contact'
import {FacebookIcon, GitHubIcon, InstagramIcon, LinkedInIcon, TikTokIcon, WhatsAppIcon} from '@/components/icons/BrandIcons'
import styles from './Contact.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/contact',
    title: 'Contact',
    description: 'Get in touch with Saad Kabeer with questions, feedback or ideas about AI automation, my projects or my articles.',
  })
}

// Public location only; the street address, phase and landmark are never shown.
const LOCATION = 'Ghori Town, Islamabad, Pakistan'
// Neutral placeholder until a Contact page image is set in Site Settings.
const PLACEHOLDER_IMAGE = '/images/contact-placeholder.webp'

export default async function ContactPage() {
  let profile: Awaited<ReturnType<typeof getProfile>>
  try {
    profile = await getProfile()
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return <CmsUnavailable title="Contact" href="/contact" />
  }

  const whatsapp = whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage)
  const phone = formatPhone(profile?.whatsappNumber)
  const email = profile?.email?.trim() || null
  const mail = emailHref(email)

  const imageAlt = profile?.contactImage?.alt?.trim()
  const cmsImage = imageAlt
    ? getImageUrl(profile?.contactImage, {width: 1200, height: 1500})
    : null

  // Gmail web composer; visitors not signed in to Gmail are asked to sign in,
  // so the address stays visible with Copy and a mailto fallback.
  const gmailCompose = mail && email
    ? 'https://mail.google.com/mail/?view=cm&fs=1&to=' + email
    : null
  const phoneDigits = profile?.whatsappNumber?.replace(/[^\d+]/g, '')
  const telHref = phone && phoneDigits ? 'tel:' + phoneDigits : null

  const socials = [
    {key: 'facebook', label: 'Facebook', href: safeHttpsUrl(profile?.facebookUrl), icon: <FacebookIcon />},
    {key: 'instagram', label: 'Instagram', href: safeHttpsUrl(profile?.instagramUrl), icon: <InstagramIcon />},
    {key: 'linkedin', label: 'LinkedIn', href: safeContentUrl(profile?.linkedinUrl), icon: <LinkedInIcon />},
    {key: 'github', label: 'GitHub', href: safeHttpsUrl(profile?.githubUrl), icon: <GitHubIcon />},
    {key: 'tiktok', label: 'TikTok', href: safeHttpsUrl(profile?.tiktokUrl), icon: <TikTokIcon />},
  ].filter((social) => social.href)

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <div className={styles.layout}>
        <div className={styles.media}>
          <div className={styles.imageFrame}>
            {cmsImage && imageAlt ? (
              <Image src={cmsImage} alt={imageAlt} width={1200} height={1500} quality={80}
                sizes="(min-width: 64rem) 30rem, (min-width: 40rem) 24rem, calc(100vw - 2.5rem)" preload />
            ) : (
              <Image src={PLACEHOLDER_IMAGE} alt="" width={1200} height={1500}
                sizes="(min-width: 64rem) 30rem, (min-width: 40rem) 24rem, calc(100vw - 2.5rem)" />
            )}
          </div>
          <p className={styles.mediaIntro}>
            I write about AI automation and share personal projects and experiments, from
            workflow automation with n8n to language models and document Q&amp;A.
          </p>
        </div>

        <div className={styles.main}>
          <header className={styles.header}>
            <h1 className={'site-heading ' + styles.title}>Get in touch</h1>
            <p className={styles.intro}>
              Questions, feedback or ideas about my projects and articles? Send me a message.
            </p>
          </header>
          <ContactForm fallbackEmail={email} whatsappHref={whatsapp} />
        </div>
      </div>

      <section className={styles.info} aria-labelledby="contact-info-heading">
        <h2 id="contact-info-heading" className="visually-hidden">Contact information</h2>
        <ul className={styles.infoGrid}>
          <InfoItem title="Location" icon={<PinIcon />}>
            <span>{LOCATION}</span>
          </InfoItem>
          {telHref && phone && (
            <InfoItem title="Phone" icon={<PhoneIcon />}>
              <a href={telHref}>{phone}</a>
              {whatsapp && (
                <a className={styles.whatsappAction} href={whatsapp} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  <span>Message me on WhatsApp</span>
                  <span className="visually-hidden"> (opens WhatsApp in a new tab)</span>
                </a>
              )}
            </InfoItem>
          )}
          {mail && email && gmailCompose && (
            <InfoItem title="Email" icon={<MailIcon />}>
              <a href={gmailCompose} target="_blank" rel="noopener noreferrer" title="Opens Gmail in a new tab">
                {email}<span className="visually-hidden"> (opens Gmail compose in a new tab)</span>
              </a>
              <span className={styles.emailActions}>
                <CopyEmailButton email={email} />
                <a className={styles.altEmailLink} href={mail}>Other email app</a>
              </span>
            </InfoItem>
          )}
        </ul>

        {socials.length > 0 && (
          <div className={styles.extras}>
            {socials.length > 0 && (
              <ul className={styles.socials} aria-label="Social profiles">
                {socials.map((social) => (
                  <li key={social.key}>
                    <a href={social.href!} target="_blank" rel="noopener noreferrer"
                      aria-label={social.label + ' (opens in a new tab)'} title={social.label} data-brand={social.key}>
                      {social.icon}
                    </a>
                  </li>
                ))}
              </ul>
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
function PhoneIcon() {
  return <Svg><path d="M5 3.5h3.2l1.6 4-2.1 1.3a11 11 0 0 0 5.5 5.5l1.3-2.1 4 1.6V17a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 5.7 2 2 0 0 1 5 3.5Z" /></Svg>
}
function MailIcon() {
  return <Svg><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="m4 7 8 6 8-6" /></Svg>
}
