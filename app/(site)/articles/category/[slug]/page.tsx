import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {Breadcrumbs} from '@/components/Breadcrumbs'
import {
  ArticleGrid,
  categoryHref,
  CategoryNav,
  usedCategories,
  visibleArticles,
} from '@/components/articles/ArticleIndex'
import {EmptyState} from '@/components/ui/EmptyState'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {getPageMetadata} from '@/lib/metadata'
import {serviceDetail, serviceForArticle, serviceHref} from '@/lib/serviceDetails'
import {getArticleCategories, getArticles} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import styles from './Category.module.css'

type PageProps = {params: Promise<{slug: string}>}

export async function generateStaticParams() {
  try {
    const [articles, categories] = await Promise.all([getArticles(), getArticleCategories()])
    return usedCategories(categories, articles).map(({slug}) => ({slug}))
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return [] // Built on the first visit instead.
  }
}

async function load(slug: string) {
  const [articles, all] = await Promise.all([getArticles(), getArticleCategories()])
  const categories = usedCategories(all, articles)
  const category = categories.find((item) => item.slug === slug)
  return {
    categories,
    category,
    articles: visibleArticles(articles).filter((article) => category && article.category?._id === category._id),
  }
}

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {slug} = await params
  try {
    const {category} = await load(slug)
    if (!category) return {title: 'Topic not found', robots: {index: false, follow: true}}
    return getPageMetadata({
      path: categoryHref(slug),
      title: category.title + ': Guides' + ' | Saad Kabeer',
      description: category.description?.trim()
        ? category.description.trim() + ' Practical guides with examples, limits and checklists.'
        : undefined,
    })
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return {title: 'Articles temporarily unavailable', robots: {index: false, follow: true}}
  }
}

export default async function CategoryPage({params}: PageProps) {
  const {slug} = await params
  let data: Awaited<ReturnType<typeof load>>
  try {
    data = await load(slug)
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return (
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <SectionHeading as="h1" title="Articles temporarily unavailable" />
        <EmptyState title="The articles could not be loaded" description="Please try again shortly." />
      </main>
    )
  }

  const {category, categories, articles} = data
  if (!category) notFound()
  const service = serviceForArticle(null, slug)
  const serviceName = serviceDetail(service)?.shortName

  return (
    <main id="main-content" tabIndex={-1} className={'site-container ' + styles.page}>
      <Breadcrumbs items={[
        {label: 'Home', href: '/'},
        {label: 'Insights', href: '/articles'},
        {label: category.title, href: categoryHref(slug)},
      ]} />
      <header className={styles.header}>
        <SectionHeading as="h1" eyebrow="Topic" title={category.title} description={category.description ?? undefined} />
        <p className={styles.count}>{articles.length} {articles.length === 1 ? 'article' : 'articles'}</p>
      </header>
      <CategoryNav categories={categories} current={slug} />
      <ArticleGrid articles={articles} heading="All articles on this topic" />
      {service && serviceName && (
        <p className={styles.service}>
          Would you rather have it built?{' '}
          <Link href={serviceHref(service)}>See how we approach it: {serviceName}</Link>
        </p>
      )}
    </main>
  )
}
