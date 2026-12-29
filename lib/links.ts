import {SITE_ORIGIN} from '@/lib/site'

// Articles store full links such as https://saadkabeer.online/articles/x.
// On this website they must open this website's own page, whatever its domain is.
const OWN_ORIGINS = new Set([SITE_ORIGIN, 'https://saadkabeer.online', 'https://www.saadkabeer.online'])
// The personal portfolio lives at the same domain, so only links to these pages are ours.
const OWN_PAGES = /^\/(?:articles|services|projects|contact|tools)(?:\/|$)/

/** Turns a full link to this website into a path; leaves every other link unchanged. */
export function ownPath(href: string): string {
  try {
    const url = new URL(href)
    return (url.origin === SITE_ORIGIN || (OWN_ORIGINS.has(url.origin) && OWN_PAGES.test(url.pathname)))
      ? url.pathname + url.search + url.hash : href
  } catch {
    return href
  }
}
