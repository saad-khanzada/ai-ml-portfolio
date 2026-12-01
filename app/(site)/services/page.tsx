import type {Metadata} from 'next'
import Link from 'next/link'
import type {SERVICES_QUERY_RESULT} from '@/types/sanity.generated'
import {getPageMetadata} from '@/lib/metadata'
import {getProfile, getServices} from '@/sanity/lib/content'
import {CmsFetchError} from '@/sanity/lib/fetch'
import {ProjectCard} from '@/components/ProjectCard'
import {EmptyState} from '@/components/ui/EmptyState'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {FinalCta} from '@/components/home/HomeSections'
import {emailHref, safeHttpsUrl, whatsappHref} from '@/lib/contact'
import styles from './Services.module.css'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: '/services',
    title: 'Services',
    description:
      'Lead management automation for marketing agencies, plus AI chatbots, WhatsApp automation and custom business automation.',
  })
}

const PROCESS = [
  {title: 'Discovery call', text: 'A short conversation about how inquiries reach you and where they stall.'},
  {title: 'Process map', text: 'We document the current flow: sources, people, tools and hand-offs.'},
  {title: 'Agreed rules', text: 'Qualification, routing, follow-up timing and when a person must decide.'},
  {title: 'Build and test', text: 'Tested with real examples, including duplicates, missing details and failures.'},
  {title: 'Handover and support', text: 'Documentation, a walkthrough, and agreed adjustments and post-delivery support scoped to the project.'},
]

const FAQ = [
  {
    q: 'Do we need to change our CRM or tools?',
    a: 'No. We work with the tools you already use, such as web forms, ad lead forms, Gmail, Google Sheets, WhatsApp or your CRM, wherever they allow integration.',
  },
  {
    q: 'What happens when a lead does not fit the rules?',
    a: 'It is held for review with the reason recorded, so a person makes the decision. The automation does not guess.',
  },
  {
    q: 'Do you generate leads or run ads?',
    a: 'No. We work on what happens after a lead arrives: capture, qualification, routing, follow-up and record keeping.',
  },
  {
    q: 'Who owns the workflow?',
    a: 'We agree this at the start. Where possible, workflows run in accounts you control and are documented so your team understands how they work.',
  },
  {
    q: 'What do you need from us to start?',
    a: 'A short call, access to the tools involved, and agreement on the rules: what qualifies a lead, who receives it and when to follow up.',
  },
  {
    q: 'Is support included after delivery?',
    a: 'Agreed adjustments and post-delivery support are included based on the project scope. The terms are confirmed in writing before work starts.',
  },
]

function List({title, items, tone}: {title: string; items?: string[] | null; tone?: 'muted'}) {
  const visible = (items ?? []).filter((item) => item?.trim())
  if (visible.length === 0) return null
  return (
    <div className={styles.list} data-tone={tone}>
      <h4>{title}</h4>
      <ul>
        {visible.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  )
}

function ServiceBlock({
  service,
  primary = false,
}: {
  service: SERVICES_QUERY_RESULT[number]
  primary?: boolean
}) {
  if (!service.title?.trim()) return null
  const related = (service.relatedProjects ?? []).filter((project) => project?.title?.trim())

  return (
    <section
      id={service.slug ?? undefined}
      aria-labelledby={'service-' + service._id}
      className={styles.service + (primary ? ' ' + styles.primary : '')}
    >
      <div className={styles.serviceIntro}>
        <p className="site-label">
          {primary ? 'Primary specialization' : 'Service'}
          {service.availability === 'on-request' && (
            <span className={styles.availability}>Available on request</span>
          )}
        </p>
        <h2 id={'service-' + service._id} className={styles.serviceTitle}>{service.title}</h2>
        {service.shortDescription && <p className={styles.lead}>{service.shortDescription}</p>}
        {service.problem && (
          <div className={styles.problem}>
            <h3>The problem</h3>
            <p>{service.problem}</p>
          </div>
        )}
      </div>
      <div className={styles.serviceDetail}>
        <List title="What we build" items={service.whatWeBuild} />
        <List title="How it helps" items={service.outcomes} />
        <List title="Not included" items={service.notIncluded} tone="muted" />
      </div>
      {related.length > 0 && (
        <div className={styles.related}>
          <h3>Related work</h3>
          <ul className="site-card-grid">
            {related.map((project) => (
              <li key={project._id}>
                <ProjectCard project={project} headingLevel="h4" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default async function ServicesPage() {
  let services: SERVICES_QUERY_RESULT
  let profile: Awaited<ReturnType<typeof getProfile>>
  try {
    ;[services, profile] = await Promise.all([getServices(), getProfile()])
  } catch (error) {
    if (!(error instanceof CmsFetchError)) throw error
    return (
      <main id="main-content" tabIndex={-1} className="site-container site-section">
        <h1 className="site-heading site-heading-lg">Services</h1>
        <EmptyState title="Services are temporarily unavailable" description="Please try again shortly." />
      </main>
    )
  }

  const primary = services.find((service) => service.tier === 'primary')
  const core = services.filter((service) => service.tier === 'core')
  const additional = services.filter((service) => service.tier === 'additional')
  const links = {
    whatsapp: whatsappHref(profile?.whatsappNumber, profile?.whatsappMessage),
    booking: safeHttpsUrl(profile?.bookingUrl),
    email: emailHref(profile?.email),
  }

  return (
    <main id="main-content" tabIndex={-1}>
      <header className={'site-container ' + styles.intro}>
        <p className="site-label">Services</p>
        <h1 className="site-heading site-heading-lg">
          Automation for the work that happens after a lead arrives, and beyond.
        </h1>
        <p className={styles.introText}>
          Our main focus is lead management for marketing agencies. We also build AI chatbots,
          WhatsApp automation and custom workflows for businesses that want repetitive work handled reliably.
        </p>
        {services.length > 0 && (
          <nav aria-label="Services on this page" className={styles.jump}>
            <ul>
              {services.filter((service) => service.slug && service.title).map((service) => (
                <li key={service._id}><a href={'#' + service.slug}>{service.title}</a></li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      {services.length === 0 ? (
        <div className="site-container site-section">
          <EmptyState title="Service details are being updated" description="Please contact us to discuss your project." />
        </div>
      ) : (
        <div className={'site-container ' + styles.services}>
          {primary && <ServiceBlock service={primary} primary />}
          {core.map((service) => <ServiceBlock key={service._id} service={service} />)}
          {additional.map((service) => <ServiceBlock key={service._id} service={service} />)}
        </div>
      )}

      <section aria-labelledby="process-heading" className="site-section site-section-warm">
        <div className="site-container">
          <SectionHeading id="process-heading" eyebrow="How a project runs" title="From first call to handover" />
          <ol className={styles.process}>
            {PROCESS.map((step, index) => (
              <li key={step.title}>
                <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <p className={styles.tools}>
            Built with tools such as n8n, Make, APIs and AI models, chosen to fit what you already use.
          </p>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="site-container site-section">
        <div className={styles.faqLayout}>
          <div>
            <SectionHeading id="faq-heading" eyebrow="Questions" title="Before you get in touch" />
            <p className={styles.faqNote}>
              Something else? <Link href="/contact">Ask us directly</Link>.
            </p>
          </div>
          <div className={styles.faq}>
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <FinalCta links={links} />
    </main>
  )
}
