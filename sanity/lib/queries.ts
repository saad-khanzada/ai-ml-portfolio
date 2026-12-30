import {defineQuery} from 'next-sanity'

export const PROJECT_CATEGORIES_QUERY = defineQuery(`
  *[_type == "projectCategory"]
  | order(coalesce(displayOrder, 2147483647) asc, title asc, _id asc) {
    _id,
    title,
    "slug": slug.current,
    description,
    displayOrder
  }
`)

export const SKILLS_QUERY = defineQuery(`
  *[_type == "skill"]
  | order(coalesce(displayOrder, 2147483647) asc, name asc, _id asc) {
    _id,
    name,
    category,
    displayOrder,
    "featured": coalesce(featured, false),
    level,
    icon {
      _type,
      asset,
      alt,
      crop,
      hotspot
    }
  }
`)

export const PROFILE_QUERY = defineQuery(`
  *[_type == "profile" && _id == $profileId][0] {
    _id,
    name,
    headline,
    introduction,
    bio,
    profileImage,
    email,
    location,
    resume {
      asset-> {
        _id,
        url,
        originalFilename,
        mimeType,
        size
      }
    },
    githubUrl,
    linkedinUrl,
    huggingFaceUrl,
    additionalSocialLinks,
    education,
    projectsCtaText,
    resumeCtaText,
    contactCtaHeading,
    contactCtaText,
    footerTagline,
    footerText,
    siteTitle,
    seoTitle,
    seoDescription,
    socialImage,
    heroLabel,
    heroHeadline,
    heroSubheadline,
    whatsappNumber,
    whatsappMessage,
    bookingUrl,
    bookingDetails,
    contactAddress,
    contactImage,
    facebookUrl,
    instagramUrl,
    tiktokUrl,
    showTiktok
  }
`)

export const PROJECTS_QUERY = defineQuery(`
  *[_type == "project"]
  | order(projectDate desc, _id asc) {
    _id,
    title,
    summary,
    "slug": slug.current,
    coverImage,
    projectDate,
    "featured": coalesce(featured, false),
    projectType,
    "hasVideo": defined(videoUrl),
    tags,
    primaryCategory-> {
      _id,
      title,
      "slug": slug.current
    },
    technologies[]-> {
      _id,
      name,
      category
    }
  }
`)

export const PROJECT_BY_SLUG_QUERY = defineQuery(`
  *[_type == "project" && defined(slug.current) && slug.current == $slug]
  | order(_id asc) [0] {
    _id,
    title,
    summary,
    "slug": slug.current,
    coverImage,
    projectDate,
    "featured": coalesce(featured, false),
    tags,
    primaryCategory-> {
      _id,
      title,
      "slug": slug.current
    },
    technologies[]-> {
      _id,
      name,
      category
    },
    projectType,
    problem,
    objective,
    approach,
    content,
    decisionPoints,
    exceptionHandling,
    results,
    metrics,
    screenshots,
    challenges,
    limitations,
    whatILearned,
    githubUrl,
    liveDemoUrl,
    huggingFaceUrl,
    notebookUrl,
    datasetUrl,
    videoUrl,
    seoTitle,
    seoDescription
  }
`)

// Articles (internal type "blogPost", shown as Article / Insights).
export const ARTICLES_QUERY = defineQuery(`
  *[_type == "blogPost" && defined(slug.current) && defined(title)]
  | order(publishedAt desc, _id asc) {
    _id,
    title,
    excerpt,
    "slug": slug.current,
    coverImage,
    publishedAt,
    updatedAt,
    "featured": coalesce(featured, false),
    tags,
    category-> {
      _id,
      title,
      "slug": slug.current
    },
    "textLength": length(pt::text(body))
  }
`)

export const ARTICLE_CATEGORIES_QUERY = defineQuery(`
  *[_type == "articleCategory" && defined(slug.current)]
  | order(coalesce(displayOrder, 2147483647) asc, title asc, _id asc) {
    _id,
    title,
    "slug": slug.current,
    description
  }
`)

export const ARTICLE_BY_SLUG_QUERY = defineQuery(`
  *[_type == "blogPost" && defined(slug.current) && slug.current == $slug]
  | order(_id asc) [0] {
    _id,
    title,
    excerpt,
    "slug": slug.current,
    coverImage,
    publishedAt,
    updatedAt,
    "featured": coalesce(featured, false),
    tags,
    category-> {
      _id,
      title,
      "slug": slug.current
    },
    "textLength": length(pt::text(body)),
    body,
    socialImage,
    author-> {
      _id,
      name
    },
    // Hand-picked recommendations; unpublished or removed items do not resolve and are skipped.
    "relatedProjects": relatedProjects[defined(@->slug.current) && defined(@->title)]-> {
      _id,
      title,
      summary,
      "slug": slug.current,
      coverImage
    },
    "relatedArticles": relatedArticles[defined(@->slug.current) && defined(@->title)]-> {
      _id,
      title,
      excerpt,
      "slug": slug.current,
      coverImage
    },
    // Previous single-project field, used only when relatedProjects is empty.
    relatedProject-> {
      _id,
      title,
      summary,
      "slug": slug.current,
      coverImage
    },
    seoTitle,
    seoDescription,
    "previous": *[_type == "blogPost" && defined(slug.current) && defined(title) &&
      _id != ^._id && publishedAt < ^.publishedAt]
      | order(publishedAt desc) [0] {title, "slug": slug.current},
    "next": *[_type == "blogPost" && defined(slug.current) && defined(title) &&
      _id != ^._id && publishedAt > ^.publishedAt]
      | order(publishedAt asc) [0] {title, "slug": slug.current}
  }
`)

export const EXPERIENCE_QUERY = defineQuery(`
  *[_type == "experience"]
  | order(coalesce(isCurrent, false) desc, startDate desc, _id asc) {
    _id,
    "featuredOnHome": coalesce(featuredOnHome, false),
    role,
    organization,
    employmentType,
    startDate,
    endDate,
    "isCurrent": coalesce(isCurrent, false),
    location,
    workplaceType,
    description,
    responsibilities,
    skills[]-> {
      _id,
      name,
      category
    },
    organizationLogo,
    externalUrl
  }
`)

export const CERTIFICATIONS_QUERY = defineQuery(`
  *[_type == "certification"]
  | order(coalesce(featured, false) desc, issueDate desc, _id asc) {
    _id,
    title,
    provider,
    issueDate,
    credentialId,
    credentialUrl,
    certificateImage,
    skills[]-> {
      _id,
      name,
      category
    },
    "featured": coalesce(featured, false)
  }
`)

export const SERVICES_QUERY = defineQuery(`
  *[_type == "service" && defined(slug.current)]
  | order(
    select(tier == "primary" => 0, tier == "core" => 1, 2) asc,
    coalesce(displayOrder, 2147483647) asc,
    title asc,
    _id asc
  ) {
    _id,
    title,
    "slug": slug.current,
    tier,
    availability,
    shortDescription,
    problem,
    whatWeBuild,
    outcomes,
    notIncluded,
    relatedProjects[]-> {
      _id,
      title,
      summary,
      "slug": slug.current,
      coverImage,
      projectDate,
      "featured": coalesce(featured, false),
      projectType,
      "hasVideo": defined(videoUrl),
      tags,
      primaryCategory-> {
        _id,
        title,
        "slug": slug.current
      },
      technologies[]-> {
        _id,
        name,
        category
      }
    }
  }
`)
