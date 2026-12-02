import Link from 'next/link'
import {SectionHeading} from '@/components/ui/SectionHeading'

export default function ArticleNotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <SectionHeading
        as="h1"
        title="Article not found"
        description="This article may have been moved, unpublished or not published yet."
      />
      <Link className="site-button site-button-secondary" href="/articles">
        Browse all articles
      </Link>
    </main>
  )
}
