import Image from 'next/image'
import Link from 'next/link'
import type {ContentImage} from '@/types/sanity.generated'
import {sharpSizes} from '@/lib/imageSizes'
import {getImageUrl} from '@/sanity/lib/image'
import styles from './RelatedContent.module.css'

export type RelatedItem = {
  _id: string
  title: string | null
  slug: string | null
  description?: string | null
  coverImage?: ContentImage | null
}

const TEXT = {
  project: {single: 'Related project', plural: 'Related projects', action: 'View project', base: '/projects/'},
  article: {single: 'Related article', plural: 'Related articles', action: 'Read article', base: '/articles/'},
}

/** Hand-picked recommendations as compact rows; renders nothing when empty. */
export function RelatedContent({kind, items}: {kind: 'project' | 'article'; items: RelatedItem[]}) {
  const rows = items.filter((item) => item.title?.trim() && item.slug)
  if (rows.length === 0) return null
  const text = TEXT[kind]
  const headingId = 'related-' + kind + 's-heading'

  return (
    <section className={styles.related} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>{rows.length === 1 ? text.single : text.plural}</h2>
      <ul className={styles.list}>
        {rows.map((item) => {
          // Square crop; the loader picks the size that the screen needs.
          const thumb = getImageUrl(item.coverImage, {width: 160, height: 160})
          const description = item.description?.trim()
          return (
            <li key={item._id} className={styles.item}>
              <div className={styles.thumb}>
                {thumb && (
                  <Image src={thumb} alt="" width={80} height={80} sizes={sharpSizes('(min-width: 40rem) 80px, 64px')} quality={85} />
                )}
              </div>
              <div className={styles.body}>
                <h3 className={styles.title}>
                  <Link className={styles.link} href={text.base + item.slug}>{item.title!.trim()}</Link>
                </h3>
                {description && <p className={styles.description}>{description}</p>}
                <p className={styles.action} aria-hidden="true">{text.action} <span>{'→'}</span></p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
