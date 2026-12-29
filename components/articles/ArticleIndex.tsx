import Link from 'next/link'
import type {ARTICLE_CATEGORIES_QUERY_RESULT, ARTICLES_QUERY_RESULT} from '@/types/sanity.generated'
import {ArticleCard} from '@/components/articles/ArticleCard'
import styles from './ArticleIndex.module.css'

const PAGE_SIZE = 9

export function categoryHref(slug: string) {
  return '/articles/category/' + slug
}

export function articlesPageHref(page: number) {
  return page > 1 ? '/articles/page/' + page : '/articles'
}

/** Pages of the main list. The newest article is shown separately on the first page. */
export function articlePageCount(total: number): number {
  return Math.max(1, Math.ceil((total - 1) / PAGE_SIZE))
}

export function visibleArticles(articles: ARTICLES_QUERY_RESULT) {
  return articles.filter((article) => article.title?.trim() && article.slug)
}

/** Only categories that currently have published articles. */
export function usedCategories(categories: ARTICLE_CATEGORIES_QUERY_RESULT, articles: ARTICLES_QUERY_RESULT) {
  const used = new Set(visibleArticles(articles).map((article) => article.category?._id).filter(Boolean))
  return categories.flatMap((category) =>
    category.title?.trim() && category.slug && used.has(category._id)
      ? [{_id: category._id, title: category.title.trim(), slug: category.slug, description: category.description}]
      : [])
}

export function CategoryNav({
  categories,
  current,
}: {
  categories: ReturnType<typeof usedCategories>
  current?: string
}) {
  if (categories.length < 2) return null
  return (
    <nav className={styles.filters} aria-label="Article topics">
      <ul>
        <li><Link href="/articles" aria-current={current === undefined ? 'page' : undefined}>All</Link></li>
        {categories.map((category) => (
          <li key={category._id}>
            <Link href={categoryHref(category.slug)} aria-current={current === category.slug ? 'page' : undefined}>
              {category.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function ArticleGrid({
  articles,
  page,
  pageCount = 1,
  heading,
}: {
  articles: ARTICLES_QUERY_RESULT
  /** Leave out to show every article. */
  page?: number
  pageCount?: number
  heading: string
}) {
  const items = page ? articles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) : articles
  if (items.length === 0) return null

  return (
    <section aria-labelledby="articles-heading" className={styles.results}>
      <h2 id="articles-heading" className={styles.resultsHeading}>{heading}</h2>
      <ul className="site-card-grid">
        {items.map((article) => <li key={article._id}><ArticleCard article={article} /></li>)}
      </ul>
      {page && pageCount > 1 && (
        <nav className={styles.pagination} aria-label="Article pages">
          {page > 1
            ? <Link className="site-button site-button-secondary" href={articlesPageHref(page - 1)}>Newer articles</Link>
            : <span />}
          <span className={styles.pageInfo}>Page {page} of {pageCount}</span>
          {page < pageCount
            ? <Link className="site-button site-button-secondary" href={articlesPageHref(page + 1)}>Older articles</Link>
            : <span />}
        </nav>
      )}
    </section>
  )
}
