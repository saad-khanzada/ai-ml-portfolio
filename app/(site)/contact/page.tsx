import {getPageMetadata} from '@/lib/metadata'
import type {Metadata} from 'next'
import {getProfile} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {safeContentUrl} from '@/components/content/RichText'
import {CmsUnavailable} from '@/components/info/CmsUnavailable'
import {emailHref, formatPhone, safeHttpsUrl, whatsappHref} from '@/lib/contact'
import styles from './Contact.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/contact',
    title: 'Contact',
    description: 'Chat on WhatsApp, book a discovery call or send an email to discuss automating how your business handles leads and inquiries.',
  })
}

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
  const booking = safeHttpsUrl(profile?.bookingUrl)
  const email = profile?.email?.trim()
  const mail = emailHref(email)
  const linkedin = safeContentUrl(profile?.linkedinUrl)
  const github = safeContentUrl(profile?.githubUrl)
  const address = profile?.contactAddress?.trim() || profile?.location?.trim()

  const options = [
    whatsapp && {
      key: 'whatsapp',
      title: 'Chat on WhatsApp',
      text: 'The quickest way to reach us. A short introduction is ready to send, so you only need to add a line about your business.',
      href: whatsapp,
      action: 'Chat on WhatsApp',
      external: true,
      primary: true,
    },
    booking && {
      key: 'booking',
      title: 'Book a Free Discovery Call',
      text: 'Pick a time that suits you for a 30-minute call. Times are shown in your own timezone.',
      href: booking,
      action: 'Book a Free Discovery Call',
      external: true,
      primary: false,
    },
    mail && {
      key: 'email',
      title: 'Send an Email',
      text: 'Prefer writing? Describe how leads or inquiries reach you today and where they get stuck.',
      href: mail,
      action: 'Send an Email',
      external: false,
      primary: false,
    },
  ].filter((option): option is Exclude<typeof option, null | undefined | '' | false> => Boolean(option))

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <div className={styles.layout}>
        <div className={styles.main}>
          <header className={styles.header}>
            <p className="site-label">Contact</p>
            <h1 className="site-heading site-heading-lg">Let&apos;s look at how your leads are handled</h1>
            <p className={styles.intro}>
              Tell us where your leads and inquiries come from and what happens to them today.
              We will reply with practical next steps, not a sales script.
            </p>
          </header>

          {options.length > 0 ? (
            <ul className={styles.options}>
              {options.map((option) => (
                <li key={option.key} className={option.primary ? styles.primaryOption : undefined}>
                  <h2>{option.title}</h2>
                  <p>{option.text}</p>
                  <a
                    className={'site-button ' + (option.primary ? 'site-button-primary' : 'site-button-secondary')}
                    href={option.href}
                    {...(option.external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
                  >
                    {option.action}
                    {option.external && <span className="visually-hidden"> (opens in a new tab)</span>}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.intro}>Contact details are being updated. Please check back shortly.</p>
          )}
        </div>

        <aside className={styles.details} aria-labelledby="contact-details-heading">
          <h2 id="contact-details-heading">Contact details</h2>
          <dl>
            {whatsapp && phone && (
              <div>
                <dt>WhatsApp</dt>
                <dd><a href={whatsapp} target="_blank" rel="noopener noreferrer">{phone}</a></dd>
              </div>
            )}
            {mail && email && (
              <div>
                <dt>Email</dt>
                <dd><a href={mail}>{email}</a></dd>
              </div>
            )}
            {linkedin && (
              <div>
                <dt>LinkedIn</dt>
                <dd><a href={linkedin} target="_blank" rel="noopener noreferrer">View LinkedIn profile</a></dd>
              </div>
            )}
            {github && (
              <div>
                <dt>GitHub</dt>
                <dd><a href={github} target="_blank" rel="noopener noreferrer">View GitHub profile</a></dd>
              </div>
            )}
            {address && (
              <div>
                <dt>Location</dt>
                <dd>{address}</dd>
              </div>
            )}
          </dl>

          <div className={styles.tips}>
            <h3>Helpful to include</h3>
            <ul>
              <li>Where your leads or inquiries come from</li>
              <li>The tools you use today, such as forms, sheets or a CRM</li>
              <li>Roughly how many inquiries you handle each week</li>
              <li>What usually goes wrong</li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  )
}
