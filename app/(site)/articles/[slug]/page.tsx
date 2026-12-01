import Link from 'next/link'
import {notFound} from 'next/navigation'
import {getDetailMetadata, SITE_ORIGIN} from '@/lib/metadata'
import {getArticleBySlug, getProfile} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {getImageUrl} from '@/sanity/lib/image'
import {contentDate} from '@/lib/contentDate'
import {
  articleHref,
  extractHeadings,
  isMeaningfullyUpdated,
  readingMinutes,
  type ArticleHeading,
} from '@/lib/articles'
import {ContentImage} from '@/components/content/ContentImage'
import {ArticleBody} from '@/components/articles/ArticleBody'
import {ArticleCard} from '@/components/articles/ArticleCard'
import {ArticleSocial} from '@/components/articles/ArticleSocial'
import {TocTracker} from '@/components/articles/TocTracker'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {EmptyState} from '@/components/ui/EmptyState'
import styles from './Article.module.css'

type PageProps = {params: Promise<{slug: string}>}

const PRACTICE_NAME = 'Saad Kabeer'
const TOC_MIN_HEADINGS = 3

export async function generateMetadata({params}: PageProps) {
  const {slug} = await params
  return getDetailMetadata('article', slug)
}

function TableOfContents({headings, variant}: {headings: ArticleHeading[]; variant: 'aside' | 'inline'}) {
  const list = (
    <ol className={styles.tocList}>
      {headings.map((heading) => (
        <li key={heading.id} data-level={heading.level}>
          <a href={'#' + heading.id}>{heading.text}</a>
        </li>
      ))}
    </ol>
  )
  if (variant === 'inline') {
    return (
      <details className={styles.tocInline} data-article-toc="">
        <summary>On this page</summary>
        {list}
      </details>
    )
  }
  return (
    <nav className={styles.tocAside} aria-label="On this page" data-article-toc="">
      <p className={styles.tocTitle}>On this page</p>
      {list}
    </nav>
  )
}

export default async function ArticlePage({params}: PageProps) {
  const {slug} = await params
  let article: Awaited<ReturnType<typeof getArticleBySlug>>

  try {
    article = await getArticleBySlug(slug)
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return (
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <SectionHeading as="h1" title="Article temporarily unavailable" />
        <EmptyState title="The article could not be loaded" description="Please try again shortly." />
        <a className="site-button site-button-secondary" href={'/articles/' + encodeURIComponent(slug)}>
          Try again
        </a>
      </main>
    )
  }

  if (!article || !article.title?.trim()) notFound()

  // Social links come from Site Settings (shared cached request with the layout).
  const profile = await getProfile().catch(() => null)

  const title = article.title.trim()
  const published = contentDate(article.publishedAt, true)
  const updated = isMeaningfullyUpdated(article.publishedAt, article.updatedAt)
    ? contentDate(article.updatedAt, true)
    : null
  const minutes = readingMinutes(article.textLength)
  const author = article.author?.name?.trim() || PRACTICE_NAME
  const category = article.category?.title?.trim() ? article.category : null
  const headings = extractHeadings(article.body)
  const showToc = headings.length >= TOC_MIN_HEADINGS
  const tags = [...new Set((article.tags ?? []).map((tag) => tag.trim()).filter(Boolean))]
  const related = (article.related ?? []).filter((item) => item.title?.trim() && item.slug)
  const previous = article.previous?.slug ? article.previous : null
  const next = article.next?.slug ? article.next : null
  const relatedProject = article.relatedProject?.title?.trim() && article.relatedProject.slug
    ? article.relatedProject
    : null

  const url = SITE_ORIGIN + '/articles/' + article.slug
  const imageUrl = getImageUrl(article.socialImage?.asset ? article.socialImage : article.coverImage,
    {width: 1200, height: 675})
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: article.seoDescription?.trim() || article.excerpt?.trim() || undefined,
    image: imageUrl ? [imageUrl] : undefined,
    datePublished: published?.dateTime,
    dateModified: (updated ?? published)?.dateTime,
    author: {'@type': 'Organization', name: author, url: SITE_ORIGIN},
    publisher: {'@type': 'Organization', name: PRACTICE_NAME, url: SITE_ORIGIN},
    mainEntityOfPage: {'@type': 'WebPage', '@id': url},
    articleSection: category?.title ?? undefined,
    keywords: tags.length ? tags.join(', ') : undefined,
  }

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(structuredData).replace(/</g, '\\u003c')}}
      />

      <div className={styles.grid} data-toc={showToc ? 'true' : undefined}>
        {showToc && <TableOfContents headings={headings} variant="aside" />}

        <div className={styles.main}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <ol>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/articles">Insights</Link></li>
              {category?.slug && (
                <li><Link href={'/articles?category=' + encodeURIComponent(category.slug)}>{category.title}</Link></li>
              )}
            </ol>
          </nav>

          <article>
            <header className={styles.header}>
              {category && <p className="site-label">{category.title}</p>}
              <h1 className={'site-heading ' + styles.title}>{title}</h1>
              {article.excerpt?.trim() && <p className={styles.excerpt}>{article.excerpt.trim()}</p>}
              <p className={styles.meta}>
                <span className={styles.author}>{author}</span>
                {published && <span>Published <time dateTime={published.dateTime}>{published.label}</time></span>}
                {updated && <span>Updated <time dateTime={updated.dateTime}>{updated.label}</time></span>}
                {minutes && <span>{minutes} min read</span>}
              </p>
            </header>

            <div className={styles.cover}>
              <ContentImage image={article.coverImage} variant="cover" preload
                sizes="(min-width: 64rem) 44rem, calc(100vw - 2.5rem)" />
            </div>

            <div className={styles.content}>
              {showToc && <TableOfContents headings={headings} variant="inline" />}
              <ArticleBody value={article.body} headings={headings} />

              {tags.length > 0 && (
                <ul className={styles.tags} aria-label="Tags">
                  {tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              )}

              {relatedProject && (
                <p className={styles.relatedProject}>
                  Related work:{' '}
                  <Link href={'/projects/' + relatedProject.slug}>{relatedProject.title}</Link>
                </p>
              )}

              <div className={styles.socialInline}>
                <ArticleSocial profile={profile} variant="inline" />
              </div>

              <aside className={styles.cta} aria-labelledby="article-cta-heading">
                <h2 id="article-cta-heading">Working through a similar process?</h2>
                <p>Tell us how inquiries and follow-ups are handled today, and we will suggest what could be made more dependable.</p>
                <Link className="site-text-link" href="/contact">
                  Talk to us <span aria-hidden="true">{'\u2192'}</span>
                </Link>
              </aside>
            </div>
          </article>
        </div>

        <div className={styles.socialAside}>
          <ArticleSocial profile={profile} variant="aside" />
        </div>
      </div>

      {(previous || next) && (
        <nav className={styles.pager} aria-label="More articles">
          {previous ? (
            <Link href={articleHref(previous.slug) ?? '/articles'} className={styles.pagerLink}>
              <span className={styles.pagerLabel}>{'←'} Previous</span>
              <span>{previous.title}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={articleHref(next.slug) ?? '/articles'} className={styles.pagerLink} data-align="end">
              <span className={styles.pagerLabel}>Next {'→'}</span>
              <span>{next.title}</span>
            </Link>
          ) : <span />}
        </nav>
      )}

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-articles-heading">
          <h2 id="related-articles-heading" className={styles.relatedHeading}>Related insights</h2>
          <ul className="site-card-grid">
            {related.map((item) => (
              <li key={item._id}><ArticleCard article={item} /></li>
            ))}
          </ul>
        </section>
      )}
      {showToc && <TocTracker ids={headings.map((heading) => heading.id)} />}
    </main>
  )
}
