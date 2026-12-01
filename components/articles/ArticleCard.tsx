import Link from 'next/link'
import type {ARTICLES_QUERY_RESULT} from '@/types/sanity.generated'
import {ContentCard} from '@/components/ui/ContentCard'
import {CardImage} from '@/components/ui/CardImage'
import {contentDate} from '@/lib/contentDate'
import {articleHref, readingMinutes} from '@/lib/articles'
import styles from './ArticleCard.module.css'

export type ArticleSummary = ARTICLES_QUERY_RESULT[number]

function Meta({article}: {article: ArticleSummary}) {
  const date = contentDate(article.publishedAt, true)
  const minutes = readingMinutes(article.textLength)
  if (!date && !minutes) return null
  return (
    <>
      {date && <time dateTime={date.dateTime}>{date.label}</time>}
      {minutes && <span>{minutes} min read</span>}
    </>
  )
}

/** Standard article card (shared card anatomy used across the site). */
export function ArticleCard({
  article,
  headingLevel = 'h3',
}: {
  article: ArticleSummary
  headingLevel?: 'h2' | 'h3' | 'h4'
}) {
  const title = article.title?.trim()
  if (!title) return null
  return (
    <ContentCard
      title={title}
      href={articleHref(article.slug)}
      image={article.coverImage}
      label={article.category?.title}
      description={article.excerpt}
      meta={<Meta article={article} />}
      linkText="Read article"
      headingLevel={headingLevel}
    />
  )
}

/** Larger card for the selected featured article on /articles. */
export function FeaturedArticle({article}: {article: ArticleSummary}) {
  const title = article.title?.trim()
  const href = articleHref(article.slug)
  if (!title || !href) return null
  return (
    <article className={styles.featured}>
      <CardImage
        image={article.coverImage}
        sizes="(min-width: 64rem) 36rem, calc(100vw - 2.5rem)"
        chip="Featured"
        preload
      />
      <div className={styles.featuredBody}>
        {article.category?.title && <p className="site-label">{article.category.title}</p>}
        <h2 className={styles.featuredTitle}>
          <Link className={styles.link} href={href}>{title}</Link>
        </h2>
        {article.excerpt?.trim() && <p className={styles.excerpt}>{article.excerpt.trim()}</p>}
        <p className={styles.meta}><Meta article={article} /></p>
        <p className={styles.action} aria-hidden="true">Read article <span>{'→'}</span></p>
      </div>
    </article>
  )
}
