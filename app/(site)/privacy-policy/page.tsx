import type {Metadata} from 'next'
import Link from 'next/link'
import {getPageMetadata} from '@/lib/metadata'
import {getProfile} from '@/sanity/lib/content'
import {SectionHeading} from '@/components/ui/SectionHeading'
import styles from '@/components/legal/Legal.module.css'

const LAST_UPDATED = {iso: '2026-12-02', label: '2 December 2026'}

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/privacy-policy',
    title: 'Privacy Policy',
    description: 'What information this website collects, why, how it is handled and which services process it.',
  })
}

export default async function PrivacyPolicyPage() {
  const profile = await getProfile().catch(() => null)
  const email = profile?.email?.trim() || null

  const contact = email
    ? <a href={'mailto:' + email}>{email}</a>
    : <Link href="/contact">our Contact page</Link>

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <div className={styles.legal}>
        <SectionHeading as="h1" eyebrow="Legal" title="Privacy Policy" />
        <p className={styles.updated}>Last updated <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.label}</time></p>

        <div className={styles.body}>
          <p>
            This policy explains what information saadkabeer.online collects, why it is collected and how it is
            handled. The website is run by Saad Kabeer, an AI automation practice based in Islamabad, Pakistan.
            If you have a question about this policy, contact us at {contact}.
          </p>

          <h2>Information you send us</h2>
          <p>
            When you use the contact form, we receive your <strong>name</strong>, <strong>email address</strong>,
            <strong> phone number</strong> (optional) and <strong>message</strong>. We use this information only to
            read and reply to your inquiry and to continue any conversation you start with us.
          </p>
          <p>
            The form does not save submissions in a database. Your message is sent by email to our business inbox,
            and you receive an automatic confirmation email that does not repeat your message. Emails are sent
            through Google&apos;s Gmail service, so Google processes them as our email provider. Messages you send
            by email or WhatsApp are handled by those services in the same way.
          </p>

          <h2>Spam protection</h2>
          <p>
            To limit spam, the form includes a hidden field and a minimum time before it can be sent. Our server also
            keeps, in temporary memory only, a one-way hash derived from your IP address for up to 15 minutes to limit
            repeated submissions, and a hash of your email address and message for up to 10 minutes to ignore
            accidental duplicates. These are not written to permanent storage and are lost when the server restarts.
          </p>

          <h2>Website analytics</h2>
          <p>
            We use Vercel Web Analytics to understand how many people visit and which pages they read. According to
            Vercel, it works without third-party cookies; visitors are identified by a hash created from the incoming
            request, and that visitor session is discarded after 24 hours. The data recorded for each page view
            includes the page address, the referring website, approximate location (country, region and city),
            browser, operating system and device type, and the time of the visit. We see this information only in
            aggregated reports. Vercel describes its practices in its{' '}
            <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">
              Web Analytics privacy documentation
            </a>.
          </p>

          <h2>Services that process data for this website</h2>
          <ul>
            <li>
              <strong>Vercel</strong> hosts the website. Like any web host, its servers receive technical
              information such as your IP address and browser details when you load a page.
            </li>
            <li>
              <strong>Sanity</strong> stores our content and delivers images from its content delivery network,
              which receives standard request information when images load.
            </li>
            <li>
              <strong>Google (Gmail)</strong> delivers the contact form emails described above.
            </li>
            <li>
              <strong>YouTube (Google):</strong> articles that include a video show a thumbnail image loaded from
              YouTube. The video player itself, in YouTube&apos;s privacy-enhanced mode, loads only after you choose
              to play the video.
            </li>
          </ul>
          <p>
            These providers may process data in countries other than your own, including the United States.
          </p>

          <h2>Cookies</h2>
          <p>
            This website does not set its own cookies for visitors and does not use advertising or third-party
            tracking cookies. The website fonts are served from our own domain.
          </p>

          <h2>Links to other services</h2>
          <p>
            Links to WhatsApp, LinkedIn, Facebook, Instagram, Gmail or a booking page take you to those services,
            which have their own privacy policies. Nothing is shared with them unless you follow the link.
          </p>

          <h2>How long information is kept</h2>
          <p>
            Contact form emails and any follow-up correspondence remain in our email inbox for as long as we need
            them to handle your inquiry and keep a record of our communication. We do not run an automatic
            deletion schedule. Analytics data is kept by Vercel according to its own reporting period.
          </p>

          <h2>Your choices</h2>
          <p>
            You can ask what information we hold about you from your messages, ask us to correct it, or ask us to
            delete your correspondence by contacting us at {contact}.
          </p>

          <h2>Changes to this policy</h2>
          <p>
            If we change how the website handles information, we will update this page and the date at the top.
          </p>
        </div>
      </div>
    </main>
  )
}
