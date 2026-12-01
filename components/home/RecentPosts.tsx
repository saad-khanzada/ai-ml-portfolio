import type {BLOG_POSTS_QUERY_RESULT} from '@/types/sanity.generated'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {ContentCard} from '@/components/ui/ContentCard'
import {contentDate} from '@/lib/contentDate'
import styles from './HomeSections.module.css'

export function RecentPosts({
  posts,
  enableDetailLinks = true,
  limit = 3,
  contained = false,
  title = 'Recent writing',
}: {
  posts: BLOG_POSTS_QUERY_RESULT
  enableDetailLinks?: boolean
  limit?: number
  contained?: boolean
  title?: string
}) {
  const recent = posts.filter((post) =>
    post.title?.trim() &&
    post.slug &&
    post.slug.length <= 96 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug),
  ).slice(0, limit)

  if (recent.length === 0) return null

  return (
    <section
      aria-labelledby="recent-posts-heading"
      className={contained ? undefined : 'site-container site-section'}
    >
      <SectionHeading id="recent-posts-heading" title={title} />
      <ul className={'site-card-grid ' + styles.blogGrid}>
        {recent.map((post) => {
          const date = contentDate(post.publishedAt, true)
          const author = post.author?.name?.trim()
          return (
            <li key={post._id}>
              <ContentCard
                title={post.title!.trim()}
                href={enableDetailLinks ? '/blog/' + post.slug : null}
                image={post.coverImage}
                label={post.tags?.find((tag) => tag?.trim()) ?? 'Article'}
                description={post.excerpt}
                meta={(date || author) ? (
                  <>
                    {date && <time dateTime={date.dateTime}>{date.label}</time>}
                    {author && <span>{author}</span>}
                  </>
                ) : null}
                linkText="Read article"
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
