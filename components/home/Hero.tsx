import type {PROFILE_QUERY_RESULT} from '@/types/sanity.generated'
import {ButtonLink} from '@/components/ui/Button'
import {LeadFlowDiagram} from '@/components/home/LeadFlowDiagram'
import styles from './Hero.module.css'

const DEFAULT_LABEL = 'Lead Management Automation for Marketing Agencies'
const DEFAULT_HEADLINE = 'Your agency brings in the leads. We make sure none of them go quiet.'
const DEFAULT_SUBHEADLINE =
  'We automate what happens after a lead arrives: capture, qualification, routing, follow-ups and CRM updates. Unusual cases go to a person with a clear reason.'

export function Hero({profile}: {profile: PROFILE_QUERY_RESULT}) {
  const label = profile?.heroLabel?.trim() || DEFAULT_LABEL
  const headline = profile?.heroHeadline?.trim() || DEFAULT_HEADLINE
  const subheadline = profile?.heroSubheadline?.trim() || DEFAULT_SUBHEADLINE

  return (
    <section aria-labelledby="hero-heading" className={'site-container ' + styles.hero}>
      <div className={styles.content}>
        <p className="site-label">{label}</p>
        <h1 id="hero-heading" className={'site-heading site-heading-lg ' + styles.headline}>
          {headline}
        </h1>
        <p className={styles.subheadline}>{subheadline}</p>
        <div className={styles.actions}>
          <ButtonLink href="/contact">Talk to us about your leads</ButtonLink>
          <ButtonLink href="/projects" variant="secondary">See our work</ButtonLink>
        </div>
      </div>
      <div className={styles.visual}>
        <LeadFlowDiagram />
      </div>
    </section>
  )
}
