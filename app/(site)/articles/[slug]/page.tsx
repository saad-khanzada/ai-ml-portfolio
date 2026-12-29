import Link from 'next/link'
import {notFound} from 'next/navigation'
import {getDetailMetadata, SITE_ORIGIN} from '@/lib/metadata'
import {getArticleBySlug, getProfile, getPublishedArticles} from '@/sanity/lib/content'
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
import {serviceDetail, serviceForArticle, serviceHref} from '@/lib/serviceDetails'
import {Breadcrumbs} from '@/components/Breadcrumbs'
import {categoryHref} from '@/components/articles/ArticleIndex'
import {ContentImage} from '@/components/content/ContentImage'
import {ArticleBody} from '@/components/articles/ArticleBody'
import {RelatedContent, type RelatedItem} from '@/components/articles/RelatedContent'
import {ArticleSocial} from '@/components/articles/ArticleSocial'
import {TocTracker} from '@/components/articles/TocTracker'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {EmptyState} from '@/components/ui/EmptyState'
import styles from './Article.module.css'

type PageProps = {params: Promise<{slug: string}>}

const PRACTICE_NAME = 'Saad Kabeer'
const TOC_MIN_HEADINGS = 3

export async function generateStaticParams() {
  try {
    return (await getPublishedArticles()).flatMap(({slug, title}) => (slug && title?.trim() ? [{slug}] : []))
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return [] // Built on the first visit instead.
  }
}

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
  const previous = article.previous?.slug ? article.previous : null
  const next = article.next?.slug ? article.next : null
  const relatedArticles: RelatedItem[] = (article.relatedArticles ?? []).flatMap((item) =>
    item?._id && item._id !== article._id
      ? [{_id: item._id, title: item.title, slug: item.slug, coverImage: item.coverImage, description: item.excerpt}]
      : [])
  // Hand-picked projects; the previous single-project field is used only when none are picked.
  const pickedProjects = (article.relatedProjects ?? []).filter((item) => item?._id)
  const relatedProjects: RelatedItem[] = (pickedProjects.length > 0 ? pickedProjects : [article.relatedProject])
    .flatMap((item) => item?._id
      ? [{_id: item._id, title: item.title, slug: item.slug, coverImage: item.coverImage, description: item.summary}]
      : [])

  const serviceSlug = serviceForArticle(article.slug, category?.slug)
  const serviceName = serviceDetail(serviceSlug)?.shortName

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
          <div className={styles.breadcrumb}>
            <Breadcrumbs showCurrent={false} items={[
              {label: 'Home', href: '/'},
              {label: 'Insights', href: '/articles'},
              ...(category?.slug && category.title
                ? [{label: category.title, href: categoryHref(category.slug)}]
                : []),
              {label: title, href: '/articles/' + article.slug},
            ]} />
          </div>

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

              <RelatedContent kind="project" items={relatedProjects} />
              <RelatedContent kind="article" items={relatedArticles} />

              <div className={styles.socialInline}>
                <ArticleSocial profile={profile} variant="inline" />
              </div>

              <aside className={styles.cta} aria-labelledby="article-cta-heading">
                <h2 id="article-cta-heading">Working through a similar process?</h2>
                <p>Tell us how inquiries and follow-ups are handled today, and we will suggest what could be made more dependable.</p>
                <div className={styles.ctaLinks}>
                  <Link className="site-button site-button-primary" href="/contact">Talk to us</Link>
                  {serviceName && (
                    <Link className="site-text-link" href={serviceHref(serviceSlug)}>
                      How we approach it: {serviceName} <span aria-hidden="true">{'\u2192'}</span>
                    </Link>
                  )}
                </div>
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

      {showToc && <TocTracker ids={headings.map((heading) => heading.id)} />}
    </main>
  )
}
