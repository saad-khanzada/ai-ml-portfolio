import type {ReactNode} from 'react'
import styles from './BenefitsStrip.module.css'

const BENEFITS: {title: string; icon: ReactNode}[] = [
  {
    title: 'Faster Lead Handling',
    icon: <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z" />,
  },
  {
    title: 'Fewer Missed Follow-ups',
    icon: (
      <>
        <path d="M12 2.75 4.5 5.5v6c0 4.6 3.2 8.2 7.5 9.75 4.3-1.55 7.5-5.15 7.5-9.75v-6L12 2.75Z" />
        <path d="m8.75 12 2.25 2.25 4.25-4.5" />
      </>
    ),
  },
  {
    title: 'Clearer Business Processes',
    icon: (
      <>
        <rect x="3" y="4" width="6" height="5" rx="1.5" />
        <rect x="15" y="4" width="6" height="5" rx="1.5" />
        <rect x="9" y="15" width="6" height="5" rx="1.5" />
        <path d="M9 6.5h6M6 9v3.5h12V9M12 12.5V15" />
      </>
    ),
  },
]

export function BenefitsStrip() {
  return (
    <section aria-label="Benefits" className="site-container">
      <ul className={styles.strip}>
        {BENEFITS.map((benefit) => (
          <li key={benefit.title}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
              strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {benefit.icon}
            </svg>
            <span>{benefit.title}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
