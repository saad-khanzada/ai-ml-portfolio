import type {Metadata} from 'next'
import Link from 'next/link'
import {Breadcrumbs} from '@/components/Breadcrumbs'
import {Faq} from '@/components/Faq'
import {AutomationCalculator} from '@/components/tools/AutomationCalculator'
import {SectionHeading} from '@/components/ui/SectionHeading'
import {articleHref} from '@/lib/articles'
import {getBooking} from '@/lib/booking'
import {getPageMetadata} from '@/lib/metadata'
import {getArticles, getProfile} from '@/sanity/lib/content'
import styles from './Calculator.module.css'

const PATH = '/tools/automation-cost-calculator'
const GUIDE = 'is-automation-worth-it-calculation'

export async function generateMetadata(): Promise<Metadata> {
  return getPageMetadata({
    path: PATH,
    title: 'Automation Cost Calculator: Is It Worth It? | Saad Kabeer',
    description:
      'Answer four simple questions and see how much time and money automating a task could save, and when it pays for itself. Free, no sign-up.',
  })
}

const QUESTIONS = [
  {
    q: 'What does the result mean?',
    a: 'It compares two monthly costs: doing the task by hand as today, and letting software do most of it. The difference is what you save. Then it shows how long it takes until that saving has paid for the set-up.',
  },
  {
    q: 'Why is there a second result, "if it goes less well"?',
    a: 'Because first estimates are nearly always too friendly. If the numbers still work with a more expensive set-up and fewer automated cases, the decision is much safer.',
  },
  {
    q: 'Which number matters most?',
    a: 'Usually how often the task comes up, and how much of it can run without a person. Test the second one with 20 real cases instead of guessing.',
  },
  {
    q: 'Is saved time the same as saved money?',
    a: 'Only if something useful happens with the time, such as serving more customers or avoiding overtime. If it is ten minutes here and there, count only a part of it.',
  },
  {
    q: 'What is not included?',
    a: 'Faster answers that win a customer, mistakes that no longer happen, and work that nobody likes to do. These can be good reasons even when the number is small.',
  },
]

export default async function CalculatorPage() {
  // The guide is linked only once it is published.
  const [articles, profile] = await Promise.all([getArticles().catch(() => []), getProfile().catch(() => null)])
  const guide = articleHref(articles.find((article) => article.slug === GUIDE)?.slug)

  return (
    <main id="main-content" tabIndex={-1}>
      <div className={'site-container ' + styles.page}>
        <Breadcrumbs items={[{label: 'Home', href: '/'}, {label: 'Automation cost calculator', href: PATH}]} />
        <SectionHeading
          as="h1"
          eyebrow="Free tool"
          title="Is it worth automating?"
          description="Think of one task that your team repeats. Answer four questions and see how much time and money you could save. The example is an invented office that types 150 inquiries a month into its customer list."
        />
        <AutomationCalculator bookingHref={getBooking(profile)?.href} />
        {guide && (
          <p className={styles.guide}>
            Not sure about a number? We explain each one in <Link href={guide}>our guide to this calculation</Link>.
          </p>
        )}
      </div>
      <section className="site-section site-section-warm" aria-labelledby="calculator-questions">
        <div className={'site-container ' + styles.questions}>
          <SectionHeading id="calculator-questions" eyebrow="Questions" title="Understanding the result" />
          <Faq items={QUESTIONS} />
        </div>
      </section>
    </main>
  )
}
