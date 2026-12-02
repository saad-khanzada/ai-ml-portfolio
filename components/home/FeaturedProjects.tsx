import Link from 'next/link'
import type {PROJECTS_QUERY_RESULT} from '@/types/sanity.generated'
import {ProjectCard} from '@/components/ProjectCard'
import {SectionHeading} from '@/components/ui/SectionHeading'
import styles from './FeaturedProjects.module.css'

export function selectFeaturedProjects(projects: PROJECTS_QUERY_RESULT) {
  return projects
    .filter((project) => project.featured && project.title?.trim())
    .slice(0, 3)
}

export function FeaturedProjects({
  projects,
}: {
  projects: PROJECTS_QUERY_RESULT
}) {
  const featured = selectFeaturedProjects(projects)
  if (featured.length === 0) return null

  return (
    <section
      id="featured-projects"
      aria-labelledby="featured-projects-heading"
      className="site-container site-section"
    >
      <div className={styles.header}>
        <SectionHeading
          id="featured-projects-heading"
          eyebrow="Projects"
          title="Personal projects, with the decisions explained"
        />
        <Link className="site-text-link" href="/projects">
          View all projects <span aria-hidden="true">{'→'}</span>
        </Link>
      </div>
      <ul className={'site-card-grid ' + styles.grid} data-count={featured.length}>
        {featured.map((project) => (
          <li key={project._id}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </section>
  )
}
