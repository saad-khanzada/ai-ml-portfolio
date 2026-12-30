import {getDetailMetadata} from '@/lib/metadata'
import {notFound} from 'next/navigation'
import Link from 'next/link'
import {BookingLink} from '@/components/booking/BookingLink'
import {VideoPlayer} from '@/components/media/VideoPlayer'
import {youtubeId} from '@/lib/articles'
import {BOOKING_LABEL, getBooking} from '@/lib/booking'
import {getProfile, getProjectBySlug, getProjects} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {EmptyState} from '@/components/ui/EmptyState'
import {SkillBadge} from '@/components/ui/SkillBadge'
import {ContentImage, imagePresentation} from '@/components/content/ContentImage'
import {RichText, hasRichText, safeContentUrl} from '@/components/content/RichText'
import {PROJECT_TYPE_LABELS} from '@/components/ProjectCard'
import styles from './CaseStudy.module.css'

type PageProps = {params: Promise<{slug: string}>}

export async function generateStaticParams() {
  try {
    return (await getProjects()).flatMap(({slug, title}) => (slug && title?.trim() ? [{slug}] : []))
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return [] // Built on the first visit instead.
  }
}

export async function generateMetadata({params}: PageProps) {
  const {slug} = await params
  return getDetailMetadata('project', slug)
}

export default async function ProjectPage({params}: PageProps) {
  const {slug} = await params
  let project: Awaited<ReturnType<typeof getProjectBySlug>>

  try {
    project = await getProjectBySlug(slug)
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return (
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <SectionHeading as="h1" title="Project temporarily unavailable" />
        <EmptyState
          title="The case study could not be loaded"
          description="Please try again shortly."
        />
        <a
          className="site-button site-button-secondary"
          href={'/projects/' + encodeURIComponent(slug)}
        >
          Try again
        </a>
      </main>
    )
  }

  if (!project || !project.title?.trim()) notFound()

  const sections = [
    {id: 'problem', title: 'Problem', value: project.problem},
    {id: 'objective', title: 'Objective', value: project.objective},
    {id: 'approach', title: 'Solution', value: project.approach},
    {id: 'implementation', title: 'How it works', value: project.content},
    {id: 'decisions', title: 'Decision points', value: project.decisionPoints},
    {id: 'exceptions', title: 'Exception handling', value: project.exceptionHandling},
    {id: 'results', title: 'Results', value: project.results},
    {id: 'challenges', title: 'Challenges', value: project.challenges},
    {id: 'limitations', title: 'Limitations', value: project.limitations},
    {id: 'lessons', title: 'Lessons learned', value: project.whatILearned},
  ].filter((section) => hasRichText(section.value, true))

  const metrics = (project.metrics ?? []).filter((metric) =>
    metric?.label?.trim() && metric?.value?.trim(),
  )
  const screenshots = (project.screenshots ?? []).filter((image) =>
    imagePresentation(image, true),
  )
  const technologies = (project.technologies ?? []).filter((skill) =>
    skill?.name?.trim(),
  )
  const tags = [...new Set(
    (project.tags ?? []).map((tag) => tag.trim()).filter(Boolean),
  )]
  const links = [
    {label: 'GitHub', value: project.githubUrl},
    {label: 'Hugging Face', value: project.huggingFaceUrl},
    {label: 'Notebook', value: project.notebookUrl},
    {label: 'Dataset', value: project.datasetUrl},
  ].map((link) => ({
    label: link.label,
    href: safeContentUrl(link.value),
  })).filter((link) => link.href)

  // YouTube plays on this page after a click; any other video opens on its own site.
  const videoUrl = safeContentUrl(project.videoUrl)
  const video = youtubeId(project.videoUrl)
  const liveDemo = safeContentUrl(project.liveDemoUrl)
  const booking = getBooking(await getProfile().catch(() => null))

  const projectType = project.projectType
    ? PROJECT_TYPE_LABELS[project.projectType]
    : null

  const date = project.projectDate ? new Date(project.projectDate) : null
  const validDate = date && Number.isFinite(date.getTime()) ? date : null

  return (
    <main id="main-content" tabIndex={-1} className={'site-container ' + styles.page}>
      <article className={styles.article}>
        <Link className={styles.back} href="/projects">
          <span aria-hidden="true">{'\u2190'}</span> Back to work
        </Link>

        <header className={styles.header}>
          {(project.primaryCategory?.title?.trim() || projectType) && (
            <p className={styles.eyebrow}>
              {project.primaryCategory?.title?.trim() && (
                <span className="site-label">{project.primaryCategory.title.trim()}</span>
              )}
              {projectType && <span className={styles.type}>{projectType}</span>}
            </p>
          )}
          <h1 className={styles.title}>{project.title.trim()}</h1>
          {project.summary?.trim() && (
            <p className="site-copy">{project.summary.trim()}</p>
          )}
          {validDate && (
            <time
              className={styles.date}
              dateTime={validDate.toISOString().slice(0, 10)}
            >
              {new Intl.DateTimeFormat('en', {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              }).format(validDate)}
            </time>
          )}
          {technologies.length > 0 && (
            <ul className={styles.badges} aria-label="Technologies">
              {technologies.map((skill) => (
                <li key={skill._id}>
                  <SkillBadge name={skill.name!} />
                </li>
              ))}
            </ul>
          )}
          {tags.length > 0 && (
            <ul className={styles.tags} aria-label="Project tags">
              {tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
          {(videoUrl || liveDemo || links.length > 0) && (
            <nav className={styles.links} aria-label="Project resources">
              {liveDemo && (
                <a href={liveDemo} className="site-button site-button-primary" target="_blank" rel="noopener noreferrer">
                  Try the live demo <span aria-hidden="true">{'\u2197'}</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              )}
              {videoUrl && (
                <a href={video ? '#demo-video' : videoUrl}
                  className={'site-button ' + (liveDemo ? 'site-button-secondary' : 'site-button-primary')}
                  {...(video ? {} : {target: '_blank', rel: 'noopener noreferrer'})}>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
                  Watch the demo
                </a>
              )}
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href!}
                  className="site-button site-button-secondary"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}
        </header>

        {video && (
          <section className={styles.video} aria-label="Demo video">
            <VideoPlayer id={video} title={project.title.trim() + ' demo'} anchor="demo-video" />
          </section>
        )}

        <ContentImage image={project.coverImage} preload={!video} variant="cover" />

        {sections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={'project-' + section.id}
            className={styles.section}
          >
            <h2 id={'project-' + section.id} className={styles.heading}>
              {section.title}
            </h2>
            <RichText value={section.value} projectImages />
          </section>
        ))}

        {metrics.length > 0 && (
          <section aria-labelledby="project-metrics" className={styles.section}>
            <h2 id="project-metrics" className={styles.heading}>Metrics</h2>
            <dl className={styles.metrics}>
              {metrics.map((metric) => (
                <div key={metric._key}>
                  <dt>{metric.label!.trim()}</dt>
                  <dd>
                    <span className={styles.metricValue}>
                      {metric.value!.trim()}
                    </span>
                    {metric.context?.trim() && <p>{metric.context.trim()}</p>}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {screenshots.length > 0 && (
          <section aria-labelledby="project-gallery" className={styles.section}>
            <h2 id="project-gallery" className={styles.heading}>Screenshots</h2>
            <div className={styles.gallery}>
              {screenshots.map((image) => (
                <ContentImage key={image._key} image={image} variant="projectScreenshot" />
              ))}
            </div>
          </section>
        )}
        <aside className={styles.cta} aria-labelledby="project-cta">
          <h2 id="project-cta">Need something similar for your business?</h2>
          <p>Tell us how your leads or inquiries are handled today, and we will suggest what to automate first.</p>
          <div className={styles.ctaActions}>
            {booking && <BookingLink href={booking.href}>{BOOKING_LABEL}</BookingLink>}
            <Link className={'site-button ' + (booking ? 'site-button-secondary' : 'site-button-primary')} href="/contact">
              Send us a message
            </Link>
          </div>
        </aside>
      </article>
    </main>
  )
}
