import type {Metadata} from 'next'
import Link from 'next/link'
import {getPageMetadata} from '@/lib/metadata'
import {getArticleCategories, getArticles} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {EmptyState} from '@/components/ui/EmptyState'
import {ArticleCard, FeaturedArticle} from '@/components/articles/ArticleCard'
import styles from './Articles.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/articles',
    title: 'Insights',
    description: 'Practical notes on lead management, inquiry handling, follow-ups and dependable business automation.',
  })
}

const PAGE_SIZE = 9

type PageProps = {
  searchParams: Promise<{[key: string]: string | string[] | undefined}>
}

function single(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' ? value : undefined
}

function listHref(category?: string, page?: number) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (page && page > 1) params.set('page', String(page))
  const query = params.toString()
  return '/articles' + (query ? '?' + query : '')
}

export default async function ArticlesPage({searchParams}: PageProps) {
  const parameters = await searchParams
  const requestedCategory = single(parameters.category)?.trim() || undefined
  const requestedPage = Number(single(parameters.page) ?? '1')

  let articles: Awaited<ReturnType<typeof getArticles>>
  let categories: Awaited<ReturnType<typeof getArticleCategories>>
  try {
    ;[articles, categories] = await Promise.all([getArticles(), getArticleCategories()])
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return (
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <SectionHeading as="h1" eyebrow="Insights" title="Notes on dependable automation" />
        <EmptyState title="Articles are temporarily unavailable" description="Please try again shortly." />
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="site-button site-button-secondary" href="/articles">Try again</a>
      </main>
    )
  }

  const visible = articles.filter((article) => article.title?.trim() && article.slug)
  // Only offer categories that currently have published articles.
  const usedCategoryIds = new Set(visible.map((article) => article.category?._id).filter(Boolean))
  const filterCategories = categories.filter((category) =>
    category.title?.trim() && category.slug && usedCategoryIds.has(category._id),
  )
  const selectedCategory = requestedCategory
    ? categories.find((category) => category.slug === requestedCategory)
    : undefined
  const invalidCategory = Boolean(requestedCategory && !selectedCategory)

  // The newest published article leads the page (the list is ordered newest first).
  const featured = !requestedCategory ? visible[0] : undefined
  const pool = (selectedCategory
    ? visible.filter((article) => article.category?._id === selectedCategory._id)
    : visible
  ).filter((article) => article._id !== featured?._id)

  const pageCount = Math.max(1, Math.ceil(pool.length / PAGE_SIZE))
  const page = Number.isInteger(requestedPage) && requestedPage >= 1
    ? Math.min(requestedPage, pageCount)
    : 1
  const pageItems = pool.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const showFeatured = featured && page === 1

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <SectionHeading
        as="h1"
        eyebrow="Insights"
        title="Notes on dependable automation"
        description="Practical write-ups on handling inquiries, following up on leads and building workflows that cope with the cases that do not fit the rules."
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
          {showFeatured && (
            <section aria-label="Latest article" className={styles.featured}>
              <FeaturedArticle article={featured} />
            </section>
          )}

          {filterCategories.length > 1 && (
            <nav className={styles.filters} aria-label="Filter articles by category">
              <ul>
                <li>
                  <Link href="/articles" aria-current={!requestedCategory ? 'page' : undefined}>All</Link>
                </li>
                {filterCategories.map((category) => (
                  <li key={category._id}>
                    <Link
                      href={listHref(category.slug!)}
                      aria-current={selectedCategory?._id === category._id ? 'page' : undefined}
                    >
                      {category.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {invalidCategory ? (
            <div className={styles.results}>
              <EmptyState title="Category not found" description="Choose another category or view all articles." />
              <Link className="site-button site-button-secondary" href="/articles">View all articles</Link>
            </div>
          ) : (selectedCategory || pageItems.length > 0) && (
            <section aria-labelledby="articles-heading" className={styles.results}>
              <h2 id="articles-heading" className={styles.resultsHeading}>
                {selectedCategory?.title ?? (showFeatured ? 'More articles' : 'Latest articles')}
              </h2>
              {pageItems.length > 0 ? (
                <ul className="site-card-grid">
                  {pageItems.map((article) => (
                    <li key={article._id}><ArticleCard article={article} /></li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  headingLevel="h3"
                  title="No articles in this category yet"
                  description="Choose another category or view all articles."
                />
              )}

              {pageCount > 1 && (
                <nav className={styles.pagination} aria-label="Article pages">
                  {page > 1
                    ? <Link className="site-button site-button-secondary" href={listHref(requestedCategory, page - 1)}>Newer articles</Link>
                    : <span />}
                  <span className={styles.pageInfo}>Page {page} of {pageCount}</span>
                  {page < pageCount
                    ? <Link className="site-button site-button-secondary" href={listHref(requestedCategory, page + 1)}>Older articles</Link>
                    : <span />}
                </nav>
              )}
            </section>
          )}
        </>
      )}
    </main>
  )
}
