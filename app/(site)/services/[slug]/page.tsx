import type {Metadata} from 'next'
import Link from 'next/link'
import {notFound} from 'next/navigation'
import {Breadcrumbs} from '@/components/Breadcrumbs'
import {Faq} from '@/components/Faq'
import {ProjectCard} from '@/components/ProjectCard'
import {ArticleCard} from '@/components/articles/ArticleCard'
import {FinalCta} from '@/components/home/HomeSections'
import {EmptyState} from '@/components/ui/EmptyState'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {getBooking} from '@/lib/booking'
import {whatsappHref} from '@/lib/contact'
import {getPageMetadata, SITE_ORIGIN} from '@/lib/metadata'
import {serviceDetail, serviceHref} from '@/lib/serviceDetails'
import {getArticles, getProfile, getServices} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import styles from './Service.module.css'

type PageProps = {params: Promise<{slug: string}>}

async function findService(slug: string) {
  const services = await getServices()
  return {services, service: services.find((item) => item.slug === slug && item.title?.trim())}
}

export async function generateStaticParams() {
  try {
    return (await getServices()).flatMap(({slug, title}) => (slug && title?.trim() ? [{slug}] : []))
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return [] // Built on the first visit instead.
  }
}

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {slug} = await params
  try {
    const {service} = await findService(slug)
    if (!service) return {title: 'Service not found', robots: {index: false, follow: true}}
    const detail = serviceDetail(slug)
    return getPageMetadata({
      path: serviceHref(slug),
      title: detail?.seoTitle ?? service.title,
      description: detail?.seoDescription ?? service.shortDescription,
    })
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return {title: 'Service temporarily unavailable', robots: {index: false, follow: true}}
  }
}

function present(items?: (string | null)[] | null): string[] {
  return (items ?? []).filter((item): item is string => Boolean(item?.trim()))
}

function CheckList({title, items, tone}: {title: string; items: string[]; tone?: 'no'}) {
  if (items.length === 0) return null
  return (
    <div className={styles.list} data-tone={tone}>
      <h3>{title}</h3>
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>
  )
}

export default async function ServicePage({params}: PageProps) {
  const {slug} = await params
  let found: Awaited<ReturnType<typeof findService>>
  let profile: Awaited<ReturnType<typeof getProfile>>
  try {
    ;[found, profile] = await Promise.all([findService(slug), getProfile()])
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return (
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <SectionHeading as="h1" title="Service temporarily unavailable" />
        <EmptyState title="The page could not be loaded" description="Please try again shortly." />
      </main>
    )
  }

  const {service, services} = found
  if (!service?.title) notFound()

  const detail = serviceDetail(slug)
  const articles = await getArticles().catch(() => [])
  const related = (detail?.articles ?? [])
    .flatMap((wanted) => articles.filter((article) => article.slug === wanted && article.title?.trim()))
    .slice(0, 3)
  const projects = (service.relatedProjects ?? []).filter((project) => project?.title?.trim())
  const others = services.filter((item) => item.slug && item.slug !== slug && item.title?.trim())
  const formHref = '/contact?topic=' + encodeURIComponent(slug)
  const links = {
    whatsapp: whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage),
    booking: getBooking(profile)?.href ?? null,
  }
  const name = detail?.shortName ?? service.title

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.shortDescription ?? undefined,
    serviceType: service.title,
    url: SITE_ORIGIN + serviceHref(slug),
    provider: {'@id': SITE_ORIGIN + '/#service', '@type': 'ProfessionalService', name: profile?.name?.trim() || 'Saad Kabeer', url: SITE_ORIGIN},
  }

  return (
    <main id="main-content" tabIndex={-1}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{__html: JSON.stringify(structuredData).replace(/</g, '\\u003c')}}
      />

      <header className={'site-container ' + styles.hero}>
        <Breadcrumbs items={[
          {label: 'Home', href: '/'},
          {label: 'Services', href: '/services'},
          {label: name, href: serviceHref(slug)},
        ]} />
        <h1 className="site-heading site-heading-lg">{detail?.heading ?? service.title}</h1>
        {service.shortDescription && <p className={styles.lead}>{service.shortDescription}</p>}
        <div className={styles.actions}>
          <Link className="site-button site-button-primary" href={formHref}>
            Tell us about your case <span aria-hidden="true">{'→'}</span>
          </Link>
          <Link className="site-button site-button-secondary" href="/tools/automation-cost-calculator">
            Is it worth it? Calculate
          </Link>
        </div>
        {service.availability === 'on-request' && (
          <p className={styles.note}>
            Available on request: we have no public example of this service yet. We check your case first and tell
            you openly what we have built before and what would be new to us.
          </p>
        )}
      </header>

      {(service.problem || detail) && (
        <section className="site-container" aria-label="Problem and example">
          <div className={styles.example}>
            {service.problem && (
              <div className={styles.problem}>
                <h2 className="site-heading site-heading-md">The problem</h2>
                <p>{service.problem}</p>
              </div>
            )}
            {detail && (
              <div>
                <h2 className={styles.exampleTitle}>{detail.example.title}</h2>
                <ol className={styles.steps}>
                  {detail.example.steps.map((step) => <li key={step}>{step}</li>)}
                </ol>
                <p className={styles.held}><strong>If something does not fit.</strong> {detail.example.held}</p>
                <p className={styles.exampleNote}>An invented example that shows the principle.</p>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="site-container site-section" aria-labelledby="scope-heading">
        <SectionHeading id="scope-heading" eyebrow="Scope" title="What you get, and what you do not" />
        <div className={styles.columns} data-count="3">
          <CheckList title="What we build" items={present(service.whatWeBuild)} />
          <CheckList title="How it helps" items={present(service.outcomes)} />
          <CheckList title="Not included" items={present(service.notIncluded)} tone="no" />
        </div>
      </section>

      {detail && (
        <section className="site-section site-section-warm" aria-labelledby="fit-heading">
          <div className="site-container">
            <SectionHeading id="fit-heading" eyebrow="Honest check" title="When it fits, and when it does not" />
            <div className={styles.columns} data-count="3">
              <CheckList title="A good fit" items={detail.goodFit} />
              <CheckList title="Rather not" items={detail.notFit} tone="no" />
              <CheckList title="What we need from you" items={detail.needs} />
            </div>
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="site-container site-section" aria-labelledby="work-heading">
          <SectionHeading id="work-heading" eyebrow="Work" title="A build you can look into" />
          <ul className={'site-card-grid ' + styles.cards}>
            {projects.map((project) => (
              <li key={project._id}><ProjectCard project={project} headingLevel="h3" /></li>
            ))}
          </ul>
        </section>
      )}

      {detail && (
        <section
          className={projects.length > 0 ? 'site-section site-section-warm' : 'site-section'}
          aria-labelledby="questions-heading"
        >
          <div className={'site-container ' + styles.questions}>
            <SectionHeading id="questions-heading" eyebrow="Questions" title="What people ask first" />
            <Faq items={detail.questions} />
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="site-container site-section" aria-labelledby="reading-heading">
          <SectionHeading id="reading-heading" eyebrow="Insights" title="Read more before you decide" />
          <ul className={'site-card-grid ' + styles.cards}>
            {related.map((article) => (
              <li key={article._id}><ArticleCard article={article} /></li>
            ))}
          </ul>
        </section>
      )}

      {others.length > 0 && (
        <nav className={'site-container ' + styles.others} aria-label="Other services">
          <p>Other services</p>
          <ul>
            {others.map((item) => (
              <li key={item._id}>
                <Link href={serviceHref(item.slug)}>{serviceDetail(item.slug)?.shortName ?? item.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <FinalCta
        links={links}
        formHref={formHref}
        title="Describe one real case."
        text="A few lines are enough: what arrives, who handles it, and what goes wrong. We tell you whether automation makes sense and what we would do first."
      />
    </main>
  )
}
