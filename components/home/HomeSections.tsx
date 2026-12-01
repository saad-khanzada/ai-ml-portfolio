import Image from 'next/image'
import Link from 'next/link'
import type {SERVICES_QUERY_RESULT} from '@/types/sanity.generated'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {ContactActions, type ContactLinks} from '@/components/ContactActions'
import styles from './Home.module.css'

const PROBLEMS = [
  {
    title: 'Replies arrive hours late',
    text: 'A lead fills in your form at 9 pm and hears back the next afternoon, if someone remembers to check.',
  },
  {
    title: 'Follow-ups depend on memory',
    text: 'Leads that are not ready today need a second and third message. Without a system, most never get one.',
  },
  {
    title: 'Nobody can say what happened',
    text: 'Was the lead contacted, qualified or passed on? The answer is spread across inboxes and spreadsheets.',
  },
  {
    title: 'Unusual inquiries slip through',
    text: 'Duplicates, missing details and requests that do not fit the usual pattern sit without an owner.',
  },
]

const STEPS = [
  {
    title: 'Map how leads move today',
    text: 'We look at where inquiries come from, who handles them and where they stall.',
  },
  {
    title: 'Agree the rules',
    text: 'What counts as qualified, who receives which lead, when to follow up and when a person should decide.',
  },
  {
    title: 'Build and test with real cases',
    text: 'Including the awkward ones: duplicates, incomplete forms and steps that fail.',
  },
  {
    title: 'Hand over and support',
    text: 'You get a clear record of how every decision is made, plus agreed adjustments and post-delivery support scoped to the project.',
  },
]

const SAFEGUARDS = [
  {title: 'Validation', text: 'Incomplete or malformed details are caught before anything is sent.'},
  {title: 'Duplicate detection', text: 'Repeat submissions are recognised, so nobody gets the same message twice.'},
  {title: 'Review queue', text: 'Leads outside the agreed rules wait for a person, with the reason written down.'},
  {title: 'Error handling', text: 'If a step fails, the lead is marked and someone is told. Nothing fails silently.'},
]

export function ProblemsSection() {
  return (
    <section aria-labelledby="problems-heading" className="site-section site-section-warm">
      <div className="site-container">
        <SectionHeading
          id="problems-heading"
          eyebrow="The problem"
          title="Most leads are not lost to bad ads. They are lost after they arrive."
        />
        <ol className={styles.problems}>
          {PROBLEMS.map((problem, index) => (
            <li key={problem.title}>
              <span className={styles.index} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{problem.title}</h3>
              <p>{problem.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function serviceHref(slug: string | null) {
  return slug ? '/services#' + slug : '/services'
}

export function ServicesOverview({
  services,
  servicesPageAvailable,
}: {
  services: SERVICES_QUERY_RESULT
  servicesPageAvailable: boolean
}) {
  const primary = services.find((service) => service.tier === 'primary')
  const core = services.filter((service) => service.tier === 'core')
  const additional = services.filter((service) => service.tier === 'additional')
  if (!primary && core.length === 0) return null

  return (
    <section aria-labelledby="services-heading" className="site-container site-section">
      <SectionHeading
        id="services-heading"
        eyebrow="Services"
        title="What we automate"
        description="Our main focus is lead management for marketing agencies. We also build chatbots, WhatsApp automation and custom workflows for other businesses."
      />

      {primary?.title && (
        <article className={styles.primaryService}>
          <div className={styles.primaryText}>
            <p className="site-label">Primary specialization</p>
            <h3>{primary.title}</h3>
            {primary.shortDescription && <p>{primary.shortDescription}</p>}
            {servicesPageAvailable && (
              <Link className="site-text-link" href={serviceHref(primary.slug)}>
                How it works <span aria-hidden="true">{'→'}</span>
              </Link>
            )}
          </div>
          <Image
            className={styles.primaryDiagram}
            src="/images/lead-management-workflow.webp"
            alt="Lead management workflow: lead capture from web forms, ads and email; validation; qualification and routing; replies and follow-ups; CRM updates and human review."
            width={1672}
            height={941}
            sizes="(min-width: 64rem) 32rem, calc(100vw - 6rem)"
          />
        </article>
      )}

      {core.length > 0 && (
        <ul className={styles.coreServices}>
          {core.map((service) => (
            <li key={service._id}>
              <h3>{service.title}</h3>
              {service.shortDescription && <p>{service.shortDescription}</p>}
              <div className={styles.serviceFooter}>
                {service.availability === 'on-request' && (
                  <span className={styles.availability}>Available on request</span>
                )}
                {servicesPageAvailable && (
                  <Link
                    className="site-text-link"
                    href={serviceHref(service.slug)}
                    aria-label={'Learn more about ' + service.title}
                  >
                    Learn more <span aria-hidden="true">{'→'}</span>
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {additional.length > 0 && (
        <p className={styles.additional}>
          <span>We also automate other business processes, such as {' '}
            {additional.flatMap((service) => service.whatWeBuild ?? []).slice(0, 3)
              .map((item) => item.charAt(0).toLowerCase() + item.slice(1)).join(', ')}.
          </span>
          {servicesPageAvailable && (
            <Link className="site-text-link" href="/services">
              All services <span aria-hidden="true">{'→'}</span>
            </Link>
          )}
        </p>
      )}
    </section>
  )
}

export function HowWeWork() {
  return (
    <section aria-labelledby="process-heading" className="site-section site-section-warm">
      <div className="site-container">
        <SectionHeading
          id="process-heading"
          eyebrow="How we work"
          title="A clear process, agreed before anything is built"
        />
        <ol className={styles.steps}>
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function ReliabilitySection() {
  return (
    <section aria-labelledby="reliability-heading" className="site-section site-section-warm">
      <div className={'site-container ' + styles.reliability}>
        <div>
          <SectionHeading
            id="reliability-heading"
            eyebrow="Reliability"
            title="When a lead does not fit the rules, a person decides."
            description="Automation should not guess. We design for the cases that go wrong, so your team sees them instead of losing them."
          />
          <ul className={styles.safeguards}>
            {SAFEGUARDS.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <figure className={styles.queue} aria-labelledby="queue-caption">
          <div className={styles.queueHeader}>
            <span>Review queue</span>
            <span className={styles.queueBadge}>2 waiting</span>
          </div>
          <ul>
            <li>
              <p className={styles.queueTitle}>New inquiry · Website form</p>
              <p className={styles.queueReason} data-tone="review">Held: budget not provided</p>
            </li>
            <li>
              <p className={styles.queueTitle}>Repeat submission · Ad lead form</p>
              <p className={styles.queueReason}>Matched to an existing lead, no second reply sent</p>
            </li>
            <li>
              <p className={styles.queueTitle}>New inquiry · WhatsApp</p>
              <p className={styles.queueReason} data-tone="review">Held: request outside agreed services</p>
            </li>
          </ul>
          <figcaption id="queue-caption">Illustrative example of a review queue.</figcaption>
        </figure>
      </div>
    </section>
  )
}

export function FinalCta({links}: {links: ContactLinks}) {
  return (
    <section aria-labelledby="final-cta-heading" className={styles.finalCta}>
      <div className={'site-container ' + styles.finalInner}>
        <div>
          <h2 id="final-cta-heading" className="site-heading site-heading-md">
            Tell us how leads reach you today.
          </h2>
          <p>We will show you where they get stuck and what we would automate first.</p>
        </div>
        <ContactActions links={links} tone="dark" />
      </div>
    </section>
  )
}
