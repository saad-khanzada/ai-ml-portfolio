import type {PROFILE_QUERY_RESULT} from '@/types/sanity.generated'
import {ButtonLink} from '@/components/ui/Button'
import {AutomationEcosystem} from '@/components/home/AutomationEcosystem'
import styles from './Hero.module.css'

const DEFAULT_LABEL = 'AI Automation Engineer'
const DEFAULT_HEADLINE = 'Practical AI automation, built and explained.'
const DEFAULT_SUBHEADLINE =
  'Personal projects, experiments and practical notes on AI automation, workflow design and LLM applications.'

/** Text after the headline's final comma is shown in the accent colour. */
function splitHeadline(headline: string): [string, string | null] {
  const index = headline.lastIndexOf(',')
  if (index < 1 || index >= headline.length - 1) return [headline, null]
  return [headline.slice(0, index + 1), headline.slice(index + 1)]
}

export function Hero({profile}: {profile: PROFILE_QUERY_RESULT}) {
  const label = profile?.heroLabel?.trim() || DEFAULT_LABEL
  const headline = profile?.heroHeadline?.trim() || DEFAULT_HEADLINE
  const subheadline = profile?.heroSubheadline?.trim() || DEFAULT_SUBHEADLINE
  const [lead, accent] = splitHeadline(headline)

  return (
    <section aria-labelledby="hero-heading" className={'site-container ' + styles.hero}>
      <div className={styles.content}>
        <p className={styles.label}>
          <span className={styles.labelDot} aria-hidden="true" />
          {label}
        </p>
        <h1 id="hero-heading" className={'site-heading ' + styles.headline}>
          {lead}
          {accent && <span className={styles.accent}>{accent}</span>}
        </h1>
        <p className={styles.subheadline}>{subheadline}</p>
        <div className={styles.actions}>
          <ButtonLink href="/projects">
            Explore projects <span aria-hidden="true">{'→'}</span>
          </ButtonLink>
          <ButtonLink href="/articles" variant="secondary">Read articles</ButtonLink>
        </div>
      </div>
      <div className={styles.visual}>
        <AutomationEcosystem />
      </div>
    </section>
  )
}
