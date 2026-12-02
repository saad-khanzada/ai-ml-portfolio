import Link from 'next/link'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {ContactActions, type ContactLinks} from '@/components/ContactActions'
import styles from './Home.module.css'

const TOPICS = [
  {
    title: 'Workflow automation with n8n',
    text: 'Connecting forms, spreadsheets, email and APIs into workflows that run reliably on their own.',
  },
  {
    title: 'Language models inside workflows',
    text: 'Using models such as Gemini to classify, extract and draft, with checks around everything they produce.',
  },
  {
    title: 'Retrieval and document Q&A',
    text: 'Grounding answers in a set of documents with embeddings and vector search, and testing where it breaks.',
  },
  {
    title: 'Designing for failure',
    text: 'Validation, duplicate checks, review steps and error handling, so an automation fails visibly instead of silently.',
  },
]

const STEPS = [
  {
    title: 'Map the process',
    text: 'Start with how information actually moves: where it comes from, who touches it and where it stalls.',
  },
  {
    title: 'Define the rules',
    text: 'Decide what the automation may do on its own and when a person should make the call.',
  },
  {
    title: 'Test the awkward cases',
    text: 'Duplicates, incomplete input and failing steps get tested, not just the happy path.',
  },
  {
    title: 'Document and share',
    text: 'Write down how each decision is made, and publish what I learn as articles and project write-ups.',
  },
]

const SAFEGUARDS = [
  {title: 'Validation', text: 'Incomplete or malformed input is caught before anything is sent.'},
  {title: 'Duplicate detection', text: 'Repeat submissions are recognised, so nobody gets the same message twice.'},
  {title: 'Review queue', text: 'Items outside the defined rules wait for a person, with the reason written down.'},
  {title: 'Error handling', text: 'If a step fails, the item is marked and someone is told. Nothing fails silently.'},
]

export function TopicsSection() {
  return (
    <section aria-labelledby="topics-heading" className="site-section site-section-warm">
      <div className="site-container">
        <SectionHeading
          id="topics-heading"
          eyebrow="What I explore"
          title="Practical AI automation, learned by building."
        />
        <ol className={styles.problems}>
          {TOPICS.map((problem, index) => (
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

export function HowIBuild() {
  return (
    <section aria-labelledby="process-heading" className="site-section site-section-warm">
      <div className="site-container">
        <SectionHeading
          id="process-heading"
          eyebrow="How I build"
          title="A repeatable approach to every automation"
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
            title="When input does not fit the rules, a person decides."
            description="Automation should not guess. In my projects I design for the cases that go wrong, so they are seen instead of lost."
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
              <p className={styles.queueReason} data-tone="review">Held: required details missing</p>
            </li>
          </ul>
          <figcaption id="queue-caption">Illustrative example from a demo workflow.</figcaption>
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
            Questions about a project or article?
          </h2>
          <p>I am happy to hear feedback, compare notes or talk through an automation idea.</p>
        </div>
        <div className={styles.finalActions}>
          <Link className={'site-button ' + styles.finalPrimary} href="/contact">Get in touch</Link>
          <ContactActions links={{whatsapp: null, email: links.email}} tone="dark" />
        </div>
      </div>
    </section>
  )
}
