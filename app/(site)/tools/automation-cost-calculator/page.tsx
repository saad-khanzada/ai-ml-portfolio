import type {Metadata} from 'next'
import Link from 'next/link'
import {Breadcrumbs} from '@/components/Breadcrumbs'
import {Faq} from '@/components/Faq'
import {AutomationCalculator} from '@/components/tools/AutomationCalculator'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {articleHref} from '@/lib/articles'
import {getPageMetadata} from '@/lib/metadata'
import {getArticles} from '@/sanity/lib/content'
import styles from './Calculator.module.css'

const PATH = '/tools/automation-cost-calculator'
const GUIDE = 'is-automation-worth-it-calculation'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: PATH,
    title: 'Automation Cost Calculator: Is It Worth It? | Saad Kabeer',
    description:
      'Work out what a task costs today, what it costs after automation, and when building it pays off. With a second, careful calculation. Free, no sign-up.',
  })
}

const QUESTIONS = [
  {
    q: 'Why are there two results?',
    a: 'Because first estimates are nearly always too friendly. The careful version takes 60 percent more for building and 20 percentage points fewer automated cases. If it still pays off within a year, the decision is much safer.',
  },
  {
    q: 'Which number changes the result most?',
    a: 'Usually the number of cases and the share that runs without handwork. That is why you should test the share with 20 real cases and not with an opinion.',
  },
  {
    q: 'Is saved time the same as saved money?',
    a: 'Only if something happens with the time. If you can take on more customers or avoid overtime, count it fully. If ten minutes here and there disappear in the day, count only a part.',
  },
  {
    q: 'What does the calculator not show?',
    a: 'Faster answers that win a customer, mistakes that no longer happen, and work that nobody likes to do. These can be good reasons even when the number is not.',
  },
]

export default async function CalculatorPage() {
  // The guide is linked only once it is published.
  const articles = await getArticles().catch(() => [])
  const guide = articleHref(articles.find((article) => article.slug === GUIDE)?.slug)

  return (
    <main id="main-content" tabIndex={-1}>
      <div className={'site-container ' + styles.page}>
        <Breadcrumbs items={[{label: 'Home', href: '/'}, {label: 'Automation cost calculator', href: PATH}]} />
        <SectionHeading
          as="h1"
          eyebrow="Free tool"
          title="Is this automation worth it?"
          description="Enter one task. You see what it costs today, what it costs afterwards, and when the building pays off. The example shows an office that copies 60 inquiries a month into its CRM."
        />
        <AutomationCalculator />
        {guide && (
          <p className={styles.guide}>
            How to find each number is explained in <Link href={guide}>our guide to this calculation</Link>.
          </p>
        )}
      </div>
      <section className="site-section site-section-warm" aria-labelledby="calculator-questions">
        <div className={'site-container ' + styles.questions}>
          <SectionHeading id="calculator-questions" eyebrow="Questions" title="How to read the result" />
          <Faq items={QUESTIONS} />
        </div>
      </section>
    </main>
  )
}
