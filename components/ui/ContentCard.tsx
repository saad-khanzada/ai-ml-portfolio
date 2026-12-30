import Link from 'next/link'
import type {ReactNode} from 'react'
import type {ContentImage} from '@/types/sanity.generated'
import {CardImage} from '@/components/ui/CardImage'
import styles from './ContentCard.module.css'

type ContentCardProps = {
  title: string
  href?: string | null
  image?: ContentImage | null
  imageSizes?: string
  chip?: string | null
  label?: string | null
  description?: string | null
  meta?: ReactNode
  tags?: string[]
  linkText?: string
  /** Marks the picture with a play symbol: the page behind the card has a video. */
  video?: boolean
  headingLevel?: 'h2' | 'h3' | 'h4'
}

/**
 * Shared card anatomy for projects, articles and future resources:
 * image (16:9, optional chip) → label → title → description → tags/meta → action.
 * The title link is stretched over the card so it is one link and one tab stop.
 */
export function ContentCard({
  title,
  href,
  image,
  imageSizes = '(min-width: 72rem) 22rem, (min-width: 48rem) 45vw, calc(100vw - 2.5rem)',
  chip,
  label,
  description,
  meta,
  tags = [],
  linkText,
  video = false,
  headingLevel: Heading = 'h3',
}: ContentCardProps) {
  const visibleTags = tags.slice(0, 3)
  const remainingTags = tags.length - visibleTags.length

  return (
    <article className={styles.card + (href ? ' ' + styles.clickable : '')}>
      <CardImage image={image} sizes={imageSizes} chip={chip} video={video} />
      <div className={styles.body}>
        {label?.trim() && <p className={'site-label ' + styles.label}>{label}</p>}
        <Heading className={styles.title}>
          {href ? <Link className={styles.link} href={href}>{title}</Link> : title}
        </Heading>
        {description?.trim() && <p className={styles.description}>{description}</p>}
        {visibleTags.length > 0 && (
          <ul className={styles.tags} aria-label="Technologies">
            {visibleTags.map((tag) => <li key={tag}>{tag}</li>)}
            {remainingTags > 0 && (
              <li className={styles.more} aria-label={remainingTags + ' more'}>+{remainingTags}</li>
            )}
          </ul>
        )}
        {meta && <div className={styles.meta}>{meta}</div>}
        {href && linkText && (
          <p className={styles.action} aria-hidden="true">
            {linkText} <span>{'→'}</span>
          </p>
        )}
      </div>
    </article>
  )
}
