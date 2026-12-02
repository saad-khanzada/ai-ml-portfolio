import 'server-only'

import type {Metadata} from 'next'
import type {ContentImage} from '@/types/sanity.generated'
import {getProfile, getProjectBySlug, getArticleBySlug} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {getImageUrl} from '@/sanity/lib/image'

export const SITE_ORIGIN = 'https://saadkabeer.online'

const FALLBACK_TITLE = 'Saad Kabeer | AI Automation Engineer'
const FALLBACK_DESCRIPTION =
  'Personal portfolio of Saad Kabeer, AI Automation Engineer: projects, experiments and educational articles on AI automation.'

// Branded fallback used when neither the page nor Site Settings provides a social image.
const DEFAULT_SOCIAL_IMAGE = {
  url: '/images/og-default.png',
  width: 1200,
  height: 630,
  alt: 'Saad Kabeer, AI Automation Engineer: projects, experiments and articles on AI automation',
}

type PageMetadataOptions = {
  path: string
  title?: string | null
  description?: string | null
  image?: ContentImage | null
  article?: boolean
  author?: string | null
  publishedAt?: string | null
  modifiedAt?: string | null
}

function socialImage(image: ContentImage | null | undefined) {
  const alt = image?.alt?.trim()
  if (!alt) return null
  const url = getImageUrl(image, {width: 1200, height: 630})
  return url ? {url, width: 1200, height: 630, alt} : null
}

export async function getPageMetadata({
  path, title, description, image, article = false, author, publishedAt, modifiedAt,
}: PageMetadataOptions): Promise<Metadata> {
  let profile: Awaited<ReturnType<typeof getProfile>> = null

  try {
    profile = await getProfile()
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    // Metadata can use neutral defaults; page-level CMS error handling remains intact.
  }

  const siteName = profile?.siteTitle?.trim() ||
    (profile?.name?.trim() ? profile.name.trim() + ' | AI Automation Engineer' : FALLBACK_TITLE)

  // Drop stray trailing separators left in CMS titles (e.g. 'Title |').
  const pageTitle = title?.trim().replace(/[\s|\u2013\u2014-]+$/, '')
  const brandName = profile?.name?.trim() || 'Saad Kabeer'
  // CMS SEO titles sometimes already include the brand; avoid repeating it.
  const resolvedTitle = pageTitle
    ? (pageTitle.toLowerCase().includes(brandName.toLowerCase())
        ? pageTitle
        : pageTitle + ' | ' + siteName)
    : profile?.seoTitle?.trim() || siteName

  const resolvedDescription = description?.trim() ||
    profile?.seoDescription?.trim() || FALLBACK_DESCRIPTION

  const sharingImage = socialImage(image) || socialImage(profile?.socialImage) || DEFAULT_SOCIAL_IMAGE
  const images = [sharingImage]
  const url = new URL(path, SITE_ORIGIN).href

  const isoTime = (value?: string | null) => {
    const date = value ? new Date(value) : null
    return date && Number.isFinite(date.getTime()) ? date.toISOString() : undefined
  }
  const publishedTime = isoTime(publishedAt)
  const modifiedTime = isoTime(modifiedAt)

  const commonOpenGraph = {
    title: resolvedTitle,
    description: resolvedDescription,
    url,
    siteName,
    images,
  }

  return {
    title: {absolute: resolvedTitle},
    description: resolvedDescription,
    alternates: {canonical: url},
    openGraph: article
      ? {
          ...commonOpenGraph,
          type: 'article',
          publishedTime,
          modifiedTime,
          authors: author?.trim() ? [author.trim()] : undefined,
        }
      : {...commonOpenGraph, type: 'website'},
    twitter: {
      card: 'summary_large_image',
      title: resolvedTitle,
      description: resolvedDescription,
      images,
    },
  }
}

export async function getDetailMetadata(
  kind: 'project' | 'article',
  slug: string,
): Promise<Metadata> {
  try {
    if (kind === 'project') {
      const project = await getProjectBySlug(slug)
      if (!project?.title?.trim()) {
        return {
          title: 'Project not found',
          robots: {index: false, follow: true},
        }
      }
      return getPageMetadata({
        path: '/projects/' + slug,
        title: project.seoTitle?.trim() || project.title,
        description: project.seoDescription?.trim() || project.summary,
        image: project.coverImage,
      })
    }

    const post = await getArticleBySlug(slug)
    if (!post?.title?.trim()) {
      return {
        title: 'Article not found',
        robots: {index: false, follow: true},
      }
    }
    return getPageMetadata({
      path: '/articles/' + slug,
      title: post.seoTitle?.trim() || post.title,
      description: post.seoDescription?.trim() || post.excerpt,
      image: post.socialImage?.asset ? post.socialImage : post.coverImage,
      article: true,
      author: post.author?.name,
      publishedAt: post.publishedAt,
      modifiedAt: post.updatedAt,
    })
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return {
      title: kind === 'project' ? 'Project temporarily unavailable' : 'Article temporarily unavailable',
      robots: {index: false, follow: true},
    }
  }
}
