// Articles store full links such as https://saadkabeer.online/articles/x.
// On this website they must open this website's own page, whatever its domain is.
const OWN_ORIGINS = new Set(['https://saadkabeer.online', 'https://www.saadkabeer.online'])

/** Turns a full link to this website into a path; leaves every other link unchanged. */
export function ownPath(href: string): string {
  try {
    const url = new URL(href)
    return OWN_ORIGINS.has(url.origin) ? url.pathname + url.search + url.hash : href
  } catch {
    return href
  }
}
