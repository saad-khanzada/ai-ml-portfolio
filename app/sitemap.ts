import type {MetadataRoute} from 'next'
import {getArticleCategories, getProjects, getPublishedArticles, getServices} from '@/sanity/lib/content'
import {categoryHref, usedCategories} from '@/components/articles/ArticleIndex'
import {serviceHref} from '@/lib/serviceDetails'
import {articleHref} from '@/lib/articles'
import {SITE_ORIGIN} from '@/lib/metadata'

export const revalidate = 60

function validSlug(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.length <= 96 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Preserve CMS failures as errors rather than publishing a misleading partial sitemap.
  const [projects, posts, services, categories] = await Promise.all([
    getProjects(),
    getPublishedArticles(),
    getServices(),
    getArticleCategories(),
  ])

  const paths = new Set([
    '/', '/services', '/projects', '/articles', '/about', '/contact',
    '/tools/automation-cost-calculator', '/privacy-policy', '/terms',
  ])

  for (const service of services) {
    if (service.title?.trim() && validSlug(service.slug)) paths.add(serviceHref(service.slug))
  }
  for (const category of usedCategories(categories, posts)) {
    if (validSlug(category.slug)) paths.add(categoryHref(category.slug))
  }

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
