import type {Metadata} from 'next'
import Link from 'next/link'
import {getPageMetadata} from '@/lib/metadata'
import {getProfile} from '@/sanity/lib/content'
import {SectionHeading} from '@/components/ui/SectionHeading'
import styles from '@/components/legal/Legal.module.css'

const LAST_UPDATED = {iso: '2026-12-02', label: '2 December 2026'}

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/terms',
    title: 'Terms',
    description: 'The terms that apply when you use the saadkabeer.online website.',
  })
}

export default async function TermsPage() {
  const profile = await getProfile().catch(() => null)
  const email = profile?.email?.trim() || null

  const contact = email
    ? <a href={'mailto:' + email}>{email}</a>
    : <Link href="/contact">the Contact page</Link>

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <div className={styles.legal}>
        <SectionHeading as="h1" eyebrow="Legal" title="Terms" />
        <p className={styles.updated}>Last updated <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.label}</time></p>

        <div className={styles.body}>
          <p>
            These terms apply to your use of saadkabeer.online, the personal website of Saad Kabeer, an AI
            Automation Engineer. By using the website, you agree to them.
          </p>

          <h2>Information on this website</h2>
          <p>
            The articles and project write-ups are provided for general and educational information. I aim to
            keep them accurate, but tools, platforms and their limits change, so I cannot guarantee that every
            detail is complete or current. Please check anything important before relying on it, especially before
            using an example in a live business process.
          </p>

          <h2>Code, prompts and examples</h2>
          <p>
            You are welcome to use the code snippets, commands, prompts and configuration examples published in the
            articles in your own work. They are provided as they are, without any warranty, and you are responsible
            for testing them and for how you use them.
          </p>

          <h2>Ownership of content</h2>
          <p>
            Unless stated otherwise, the text, images, diagrams and design of this website belong to Saad Kabeer.
            Please do not republish them as your own. Short quotations with a link back to the original page are
            welcome. Names and logos of third-party products belong to their respective owners.
          </p>

          <h2>Links to other websites</h2>
          <p>
            I link to other websites and services for convenience. I do not control them and am not responsible
            for their content or how they handle your information.
          </p>

          <h2>Limitation of liability</h2>
          <p>
            To the extent permitted by law, I am not liable for losses arising from the use of this website or of
            the information and examples it contains.
          </p>

          <h2>Privacy</h2>
          <p>
            How I handle information you send me is described in the <Link href="/privacy-policy">Privacy Policy</Link>.
          </p>

          <h2>Changes and contact</h2>
          <p>
            I may update these terms from time to time; the date at the top shows the latest version. If you have
            a question about them, contact me at {contact}.
          </p>
        </div>
      </div>
    </main>
  )
}
