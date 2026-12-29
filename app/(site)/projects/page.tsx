import {getPageMetadata} from '@/lib/metadata'
import type {Metadata} from 'next'
import {ProjectCard} from '@/components/ProjectCard'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {EmptyState} from '@/components/ui/EmptyState'
import {getProjects} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import styles from './Projects.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/projects',
    title: 'Work',
    description: 'Selected automation builds and demonstrations, with the decision points and failure handling explained.',
  })
}

export default async function ProjectsPage() {
  let projects: Awaited<ReturnType<typeof getProjects>>

  try {
    projects = await getProjects()
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error

    return (
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <SectionHeading as="h1" title="Selected work" />
        <EmptyState
          title="Projects are temporarily unavailable"
          description="Please try again shortly."
        />
        {/* Full-page navigation intentionally retries the failed CMS request. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="site-button site-button-secondary" href="/projects">
          Try again
        </a>
      </main>
    )
  }

  const visibleProjects = projects.filter((project) => project.title?.trim())

  return (
    <main id="main-content" tabIndex={-1} className="site-container site-section">
      <SectionHeading
        as="h1"
        eyebrow="Work"
        title="Selected work"
        description="Real builds and demonstrations, with the decisions and failure cases explained. Each project is labelled so you know whether it is a demo, a prototype or client work."
      />

      <section aria-labelledby="project-results-heading" className={styles.results}>
        <h2 id="project-results-heading" className="visually-hidden">All projects</h2>
        {visibleProjects.length > 0 ? (
          <ul className="site-card-grid">
            {visibleProjects.map((project) => (
              <li key={project._id}><ProjectCard project={project} /></li>
            ))}
          </ul>
        ) : (
          <EmptyState headingLevel="h3" title="No projects published yet" />
        )}
      </section>
    </main>
  )
}
