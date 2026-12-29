import Link from 'next/link'
import type {SERVICES_QUERY_RESULT} from '@/types/sanity.generated'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {serviceHref} from '@/lib/serviceDetails'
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

const LEAD_FLOW = [
  {title: 'Capture', text: 'Forms, ads, email and chats arrive in one place'},
  {title: 'Check', text: 'Details, duplicates and spam'},
  {title: 'Qualify and route', text: 'Your rules decide who gets the lead'},
  {title: 'Reply and follow up', text: 'Until the lead answers'},
  {title: 'Record in the CRM', text: 'With source and responsible person'},
  {title: 'Unclear? A person decides', text: 'The reason is written next to it', review: true},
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

const WITHOUT_SYSTEM = [
  ['Thu 21:12', 'Daniela fills in a form: new bathroom, budget given, a visit in March would suit.'],
  ['Fri 08:30', 'The email sits between two newsletters and an invoice.'],
  ['Fri 14:50', 'Somebody opens it and wants to ask a colleague first.'],
  ['Mon 10:05', 'The first reply goes out. Daniela has already agreed a visit with another company.'],
]

const WITH_WORKFLOW = [
  ['Thu 21:12', 'The same form. Her details are complete, and she is not in the CRM yet.'],
  ['Thu 21:13', 'She gets a short reply: what has arrived, who will call, and when.'],
  ['Thu 21:13', 'The inquiry is saved with source, budget and a responsible person.'],
  ['Fri 08:30', 'It is at the top of the list. The call starts with the bathroom, not with questions.'],
]

/** A concrete case before any general statement. Clearly marked as an example. */
export function InquiryStory() {
  return (
    <section aria-labelledby="story-heading" className="site-container">
      <div className={styles.story}>
        <div className={styles.storyIntro}>
          <h2 id="story-heading" className="site-heading site-heading-md">One inquiry, two evenings</h2>
          <p>It could be your own customer, or a lead from a campaign that you run for a client.</p>
        </div>
        <div className={styles.storyColumns}>
          <div>
            <h3>Without a system</h3>
            <StorySteps steps={WITHOUT_SYSTEM} />
          </div>
          <div className={styles.storyWith}>
            <h3>With an agreed workflow</h3>
            <StorySteps steps={WITH_WORKFLOW} />
          </div>
        </div>
        <div className={styles.storyFooter}>
          <p>An invented example, not a client project.</p>
          <Link className="site-text-link" href="/tools/automation-cost-calculator">
            Calculate your own case <span aria-hidden="true">{'→'}</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

function StorySteps({steps}: {steps: string[][]}) {
  return (
    <ol>
      {steps.map(([time, text]) => (
        <li key={time + text}><span className={styles.storyTime}>{time}</span><span>{text}</span></li>
      ))}
    </ol>
  )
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
          <ol className={styles.flow} aria-label="How a lead moves through the workflow">
            {LEAD_FLOW.map((step) => (
              <li key={step.title} data-review={step.review ? 'true' : undefined}>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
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

export function FinalCta({
  links,
  title = 'Tell us how leads reach you today.',
  text = 'We will show you where they get stuck and what we would automate first. If automation is not the answer, we say so.',
  formHref,
}: {
  links: ContactLinks
  title?: string
  text?: string
  formHref?: string
}) {
  return (
    <section aria-labelledby="final-cta-heading" className={'site-container ' + styles.finalCta}>
      <div className={styles.finalInner}>
        <div>
          <h2 id="final-cta-heading" className="site-heading site-heading-md">{title}</h2>
          <p>{text}</p>
        </div>
        <ContactActions links={links} tone="dark" formHref={formHref} />
      </div>
    </section>
  )
}
