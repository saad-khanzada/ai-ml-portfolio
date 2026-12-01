// Helpers shared by the Insights listing, article pages and the homepage.

const WORDS_PER_MINUTE = 200
const AVERAGE_WORD_LENGTH = 5 // characters per word, including the space

export function articleHref(slug: string | null | undefined): string | null {
  return slug && slug.length <= 96 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ? '/articles/' + slug
    : null
}

/** Estimated reading time from the plain-text length of the article body. */
export function readingMinutes(textLength: number | null | undefined): number | null {
  if (!textLength || textLength <= 0) return null
  return Math.max(1, Math.round(textLength / AVERAGE_WORD_LENGTH / WORDS_PER_MINUTE))
}

/** True when an article has a meaningful update after its publication date. */
export function isMeaningfullyUpdated(publishedAt?: string | null, updatedAt?: string | null): boolean {
  if (!publishedAt || !updatedAt) return false
  const published = Date.parse(publishedAt)
  const updated = Date.parse(updatedAt)
  return Number.isFinite(published) && Number.isFinite(updated) &&
    updated - published > 24 * 60 * 60 * 1000
}

type Block = {
  _type: string
  _key?: string
  style?: string
  children?: {text?: string}[]
}

export type ArticleHeading = {key: string; id: string; text: string; level: 2 | 3}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'section'
}

/** H2/H3 headings with stable, unique anchor IDs for the table of contents. */
export function extractHeadings(body: readonly Block[] | null | undefined): ArticleHeading[] {
  const used = new Map<string, number>()
  const headings: ArticleHeading[] = []
  for (const block of body ?? []) {
    if (block._type !== 'block' || (block.style !== 'h2' && block.style !== 'h3')) continue
    const text = (block.children ?? []).map((child) => child.text ?? '').join('').trim()
    if (!text || !block._key) continue
    const base = slugify(text)
    const count = used.get(base) ?? 0
    used.set(base, count + 1)
    headings.push({
      key: block._key,
      id: count === 0 ? base : `${base}-${count + 1}`,
      text,
      level: block.style === 'h2' ? 2 : 3,
    })
  }
  return headings
}

const YOUTUBE_ID = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#].*)?$/

export function youtubeId(url: string | null | undefined): string | null {
  const match = url?.trim().match(YOUTUBE_ID)
  return match ? match[1] : null
}

const LANGUAGE_ALIASES: Record<string, string> = {
  js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript', node: 'javascript',
  ts: 'typescript', tsx: 'typescript',
  py: 'python', python3: 'python',
  sh: 'shell', bash: 'shell', zsh: 'shell', console: 'shell',
  yml: 'yaml', md: 'markdown', text: 'plaintext', txt: 'plaintext',
  'c#': 'csharp', cs: 'csharp', 'c++': 'cpp', rb: 'ruby', kt: 'kotlin', ps1: 'powershell',
}

const SUPPORTED_LANGUAGES = new Set([
  'javascript', 'typescript', 'css', 'python', 'c', 'go', 'java', 'rust', 'json', 'diff',
  'shell', 'cpp', 'csharp', 'sql', 'html', 'yaml', 'markdown', 'plaintext', 'ruby', 'kotlin',
  'swift', 'php', 'toml', 'powershell', 'dockerfile', 'graphql',
])

/** Normalizes an editor-entered language to a highlighter language, if supported. */
export function codeLanguage(value: string | null | undefined): string | null {
  const key = value?.trim().toLowerCase()
  if (!key) return null
  const name = LANGUAGE_ALIASES[key] ?? key
  return SUPPORTED_LANGUAGES.has(name) ? name : null
}
