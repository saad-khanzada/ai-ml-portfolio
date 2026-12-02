import type {Metadata} from 'next'
import Link from 'next/link'
import SiteLayout from './(site)/layout'
import {SectionHeading} from '@/components/ui/SectionHeading'

export const metadata: Metadata = {
  title: 'Page not found | Saad Kabeer',
}

/** Branded 404 for any unmatched URL, inside the normal site header and footer. */
export default function NotFound() {
  return (
    <SiteLayout>
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <SectionHeading
          as="h1"
          eyebrow="404"
          title="This page could not be found"
          description="The link may be out of date, or the page may have moved. You can head back to the homepage or browse the latest articles."
        />
        <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem 1.5rem', marginTop: '2rem'}}>
          <Link className="site-button site-button-primary" href="/">Back to homepage</Link>
          <Link className="site-text-link" href="/articles">
            Read the articles <span aria-hidden="true">{'→'}</span>
          </Link>
        </div>
      </main>
    </SiteLayout>
  )
}
