import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {Breadcrumbs} from '@/components/Breadcrumbs'
import {
  ArticleGrid,
  articlePageCount,
  articlesPageHref,
  CategoryNav,
  usedCategories,
  visibleArticles,
} from '@/components/articles/ArticleIndex'
import {EmptyState} from '@/components/ui/EmptyState'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {getPageMetadata} from '@/lib/metadata'
import {getArticleCategories, getArticles} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import styles from './ArticlesPage.module.css'

type PageProps = {params: Promise<{page: string}>}

function parsePage(value: string): number | null {
  return /^[1-9]\d{0,2}$/.test(value) && Number(value) > 1 ? Number(value) : null
}

export async function generateStaticParams() {
  try {
    const count = articlePageCount(visibleArticles(await getArticles()).length)
    return Array.from({length: count - 1}, (_, index) => ({page: String(index + 2)}))
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return [] // Built on the first visit instead.
  }
}

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const page = parsePage((await params).page)
  if (!page) return {title: 'Page not found', robots: {index: false, follow: true}}
  return getPageMetadata({
    path: articlesPageHref(page),
    title: 'Automation Guides, page ' + page + ' | Saad Kabeer',
    description: 'More practical guides on leads, inquiries, chatbots, WhatsApp and dependable automation. Page ' + page + '.',
  })
}

/** Older articles: /articles/page/2 and so on. The first page is /articles. */
export default async function OlderArticlesPage({params}: PageProps) {
  const page = parsePage((await params).page)
  if (!page) notFound()

  let articles: Awaited<ReturnType<typeof getArticles>>
  let categories: Awaited<ReturnType<typeof getArticleCategories>>
  try {
    ;[articles, categories] = await Promise.all([getArticles(), getArticleCategories()])
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return (
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <SectionHeading as="h1" title="Articles temporarily unavailable" />
        <EmptyState title="The articles could not be loaded" description="Please try again shortly." />
      </main>
    )
  }

  const visible = visibleArticles(articles)
  const pageCount = articlePageCount(visible.length)
  if (page > pageCount) notFound()

  return (
    <main id="main-content" tabIndex={-1} className={'site-container ' + styles.page}>
      <Breadcrumbs items={[
        {label: 'Home', href: '/'},
        {label: 'Insights', href: '/articles'},
        {label: 'Page ' + page, href: articlesPageHref(page)},
      ]} />
      <SectionHeading as="h1" eyebrow="Insights" title="Older guides" />
      <CategoryNav categories={usedCategories(categories, articles)} current="" />
      <ArticleGrid articles={visible.slice(1)} page={page} pageCount={pageCount} heading={'Page ' + page} />
    </main>
  )
}
