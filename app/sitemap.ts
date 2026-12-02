import type {MetadataRoute} from 'next'
import {getProjects, getPublishedArticles} from '@/sanity/lib/content'
import {articleHref} from '@/lib/articles'
import {SITE_ORIGIN} from '@/lib/metadata'

export const revalidate = 60

function validSlug(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.length <= 96 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Preserve CMS failures as errors rather than publishing a misleading partial sitemap.
  const [projects, posts] = await Promise.all([
    getProjects(),
    getPublishedArticles(),
  ])

  const paths = new Set([
    '/', '/services', '/projects', '/articles', '/about', '/contact',
    '/privacy-policy', '/terms',
  ])

  for (const project of projects) {
    if (project.title?.trim() && validSlug(project.slug)) {
      paths.add('/projects/' + project.slug)
    }
  }

  const lastModified = new Map<string, Date>()
  for (const post of posts) {
    const href = post.title?.trim() ? articleHref(post.slug) : null
    if (!href) continue
    paths.add(href)
    const date = new Date(post.updatedAt ?? post.publishedAt ?? '')
    if (Number.isFinite(date.getTime())) lastModified.set(href, date)
  }

  return [...paths].map(path => ({
    url: new URL(path, SITE_ORIGIN).href,
    ...(lastModified.has(path) ? {lastModified: lastModified.get(path)} : {}),
  }))
}
