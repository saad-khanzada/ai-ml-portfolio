import 'server-only'

import {cache} from 'react'
import {PROFILE_DOCUMENT_ID} from '../constants'
import {fetchPublishedQuery} from './fetch'
import {ARTICLES_TAG, fetchArticleQuery} from './preview'
import {
  ARTICLE_BY_SLUG_QUERY,
  ARTICLE_CATEGORIES_QUERY,
  ARTICLES_QUERY,
  CERTIFICATIONS_QUERY,
  EXPERIENCE_QUERY,
  PROFILE_QUERY,
  PROJECT_BY_SLUG_QUERY,
  PROJECT_CATEGORIES_QUERY,
  PROJECTS_QUERY,
  SERVICES_QUERY,
  SKILLS_QUERY,
} from './queries'

function isValidSlug(slug: string): boolean {
  return slug.length <= 96 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
}

export const getProjectCategories = cache(() =>
  fetchPublishedQuery(PROJECT_CATEGORIES_QUERY),
)

export const getSkills = cache(() =>
  fetchPublishedQuery(SKILLS_QUERY),
)

export const getProfile = cache(() =>
  fetchPublishedQuery(PROFILE_QUERY, {profileId: PROFILE_DOCUMENT_ID}),
)

export const getProjects = cache(() =>
  fetchPublishedQuery(PROJECTS_QUERY),
)

export const getProjectBySlug = cache(async (slug: string) => {
  if (!isValidSlug(slug)) return null
  return fetchPublishedQuery(PROJECT_BY_SLUG_QUERY, {slug})
})

export const getArticles = cache(() =>
  fetchArticleQuery(ARTICLES_QUERY),
)

/** Published articles only, regardless of Draft Mode (sitemap, feeds). */
export const getPublishedArticles = cache(() =>
  fetchPublishedQuery(ARTICLES_QUERY, {}, {tags: [ARTICLES_TAG]}),
)

export const getArticleCategories = cache(() =>
  fetchArticleQuery(ARTICLE_CATEGORIES_QUERY),
)

export const getArticleBySlug = cache(async (slug: string) => {
  if (!isValidSlug(slug)) return null
  return fetchArticleQuery(ARTICLE_BY_SLUG_QUERY, {slug})
})

export const getExperience = cache(() =>
  fetchPublishedQuery(EXPERIENCE_QUERY),
)

export const getCertifications = cache(() =>
  fetchPublishedQuery(CERTIFICATIONS_QUERY),
)

export const getServices = cache(() =>
  fetchPublishedQuery(SERVICES_QUERY),
)
