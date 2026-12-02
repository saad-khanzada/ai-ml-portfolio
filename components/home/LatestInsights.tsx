import Link from 'next/link'
import type {ARTICLES_QUERY_RESULT} from '@/types/sanity.generated'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {ArticleCard} from '@/components/articles/ArticleCard'
import styles from './FeaturedProjects.module.css'

/** Up to three latest published articles; hidden when none exist. */
export function LatestInsights({articles}: {articles: ARTICLES_QUERY_RESULT}) {
  const latest = articles.filter((article) => article.title?.trim() && article.slug).slice(0, 3)
  if (latest.length === 0) return null

  return (
    <section aria-labelledby="latest-insights-heading" className="site-container site-section">
      <div className={styles.header}>
        <SectionHeading
          id="latest-insights-heading"
          eyebrow="Articles"
          title="Practical notes from my projects"
        />
        <Link className="site-text-link" href="/articles">
          All articles <span aria-hidden="true">{'→'}</span>
        </Link>
      </div>
      <ul className={'site-card-grid ' + styles.grid} data-count={latest.length}>
        {latest.map((article) => (
          <li key={article._id}><ArticleCard article={article} /></li>
        ))}
      </ul>
    </section>
  )
}
