import type {Metadata} from 'next'
import Link from 'next/link'
import {permanentRedirect} from 'next/navigation'
import {getPageMetadata} from '@/lib/metadata'
import {getArticleCategories, getArticles} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {EmptyState} from '@/components/ui/EmptyState'
import {FeaturedArticle} from '@/components/articles/ArticleCard'
import {
  ArticleGrid,
  categoryHref,
  CategoryNav,
  pageNumber,
  usedCategories,
  visibleArticles,
} from '@/components/articles/ArticleIndex'
import styles from './Articles.module.css'

type PageProps = {
  searchParams: Promise<{[key: string]: string | string[] | undefined}>
}

export async function generateMetadata({searchParams}: PageProps): Promise<Metadata> {
  const page = pageNumber((await searchParams).page)
  return getPageMetadata({
    path: page > 1 ? '/articles?page=' + page : '/articles',
    title: (page > 1 ? 'Insights, page ' + page : 'Automation Guides for Business Owners') + ' | Saad Kabeer',
    description: 'Practical guides on leads, inquiries, chatbots, WhatsApp and dependable automation, written for owners and agencies, with examples and limits.',
  })
}

export default async function ArticlesPage({searchParams}: PageProps) {
  const parameters = await searchParams
  const page = pageNumber(parameters.page)

  // Categories used to be a filter (?category=...); they now have their own pages.
  const oldCategory = typeof parameters.category === 'string' ? parameters.category.trim() : ''
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(oldCategory)) permanentRedirect(categoryHref(oldCategory))

  let articles: Awaited<ReturnType<typeof getArticles>>
  let categories: Awaited<ReturnType<typeof getArticleCategories>>
  try {
    ;[articles, categories] = await Promise.all([getArticles(), getArticleCategories()])
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return (
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <SectionHeading as="h1" eyebrow="Insights" title="Guides for automation you can rely on" />
        <EmptyState title="Articles are temporarily unavailable" description="Please try again shortly." />
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="site-button site-button-secondary" href="/articles">Try again</a>
      </main>
    )
  }

  const visible = visibleArticles(articles)
  // The newest published article leads the first page (the list is ordered newest first).
  const [featured, ...rest] = visible

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <SectionHeading
        as="h1"
        eyebrow="Insights"
        title="Guides for automation you can rely on"
        description="For owners, team leads and agencies. We explain what to automate, what to leave to people, and what goes wrong in practice."
      />

      {visible.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState
            title="No articles published yet"
            description="New insights will appear here soon. In the meantime, you can explore our work or get in touch."
          />
          <div className={styles.emptyActions}>
            <Link className="site-button site-button-secondary" href="/projects">See our work</Link>
            <Link className="site-button site-button-primary" href="/contact">Contact us</Link>
          </div>
        </div>
      ) : (
        <>
          {page === 1 && featured && (
            <section aria-label="Latest article" className={styles.featured}>
              <FeaturedArticle article={featured} />
            </section>
          )}
          <CategoryNav categories={usedCategories(categories, articles)} />
          <ArticleGrid articles={rest} page={page} base="/articles" heading="More articles" />
        </>
      )}
    </main>
  )
}
