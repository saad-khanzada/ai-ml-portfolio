import type {PROJECTS_QUERY_RESULT} from '@/types/sanity.generated'
import {ContentCard} from '@/components/ui/ContentCard'

type ProjectCardProps = {
  project: PROJECTS_QUERY_RESULT[number]
  sizes?: string
  enableDetailLink?: boolean
  headingLevel?: 'h2' | 'h3' | 'h4'
}

export const PROJECT_TYPE_LABELS: Record<string, string> = {
  demo: 'Portfolio demo',
  prototype: 'Prototype',
  client: 'Client project',
  internal: 'Internal tool',
}

function projectHref(slug: string | null | undefined): string | null {
  return slug && slug.length <= 96 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ? '/projects/' + slug
    : null
}

export function ProjectCard({
  project,
  sizes,
  enableDetailLink = true,
  headingLevel,
}: ProjectCardProps) {
  const title = project.title?.trim()
  if (!title) return null

  const technologies = (project.technologies ?? [])
    .map((skill) => skill?.name?.trim())
    .filter((name): name is string => Boolean(name))

  return (
    <ContentCard
      title={title}
      href={enableDetailLink ? projectHref(project.slug) : null}
      image={project.coverImage}
      imageSizes={sizes}
      chip={project.projectType ? PROJECT_TYPE_LABELS[project.projectType] : null}
      label={project.primaryCategory?.title}
      description={project.summary}
      tags={technologies}
      linkText={project.hasVideo ? 'Watch the demo' : 'View project'}
      video={project.hasVideo}
      headingLevel={headingLevel}
    />
  )
}
