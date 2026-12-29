import Link from 'next/link'
import {SITE_ORIGIN} from '@/lib/metadata'
import styles from './Breadcrumbs.module.css'

export type Crumb = {label: string; href: string}

/**
 * Visible path plus the matching structured data. The last item is the current
 * page; `showCurrent={false}` hides it where the title follows directly below.
 */
export function Breadcrumbs({items, showCurrent = true}: {items: Crumb[]; showCurrent?: boolean}) {
  const visible = showCurrent ? items : items.slice(0, -1)
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: new URL(item.href, SITE_ORIGIN).href,
    })),
  }
  return (
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}
      />
      <ol>
        {visible.map((item, index) => (
          <li key={item.href}>
            {index === items.length - 1
              ? <span aria-current="page">{item.label}</span>
              : <Link href={item.href}>{item.label}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
