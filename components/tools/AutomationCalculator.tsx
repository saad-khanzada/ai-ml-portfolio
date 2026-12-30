'use client'

import {useId, useState} from 'react'
import Link from 'next/link'
import {BookingLink} from '@/components/booking/BookingLink'
import {BOOKING_LABEL} from '@/lib/booking'
import {calculate, careful, EXAMPLE, verdict, type AutomationInput} from '@/lib/calculator'
import styles from './AutomationCalculator.module.css'

type Field = {
  key: keyof AutomationInput
  label: string
  hint: string
  max: number
  unit: 'money' | 'percent' | 'minutes' | 'hours' | 'times'
}

const QUESTIONS: Field[] = [
  {key: 'casesPerMonth', label: 'How often does this task come up in a month?', hint: 'For example, how many inquiries, orders or bookings you get.', max: 100000, unit: 'times'},
  {key: 'minutesPerCase', label: 'How long does it take each time?', hint: 'Reading, typing and replying, all together.', max: 600, unit: 'minutes'},
  {key: 'hourCost', label: 'What does one hour of work cost you?', hint: 'The wage plus what you pay on top. A rough number is fine.', max: 10000000, unit: 'money'},
  {key: 'buildCost', label: 'What would it cost to set up?', hint: 'Use the offer you received. The number shown is only an example, not our price.', max: 1000000000, unit: 'money'},
]

const ASSUMPTIONS: Field[] = [
  {key: 'percentAutomated', label: 'Runs without a person', hint: 'The rest is still done by hand.', max: 100, unit: 'percent'},
  {key: 'minutesChecking', label: 'Quick look at each automated one', hint: 'Somebody should still glance at the result.', max: 600, unit: 'minutes'},
  {key: 'toolsPerMonth', label: 'Software per month', hint: 'Subscriptions and usage fees.', max: 1000000000, unit: 'money'},
  {key: 'careHoursPerMonth', label: 'Upkeep per month', hint: 'Fixing errors and small changes.', max: 500, unit: 'hours'},
  {key: 'careHourCost', label: 'Cost of one hour of upkeep', hint: 'Your provider or a colleague.', max: 10000000, unit: 'money'},
]

const CURRENCIES = ['EUR', 'USD', 'GBP', 'AUD', 'CAD', 'PKR'] as const
const UNITS = {percent: '%', minutes: 'minutes', hours: 'hours', times: 'times'} as const

const VERDICT = {
  yes: {
    title: 'Yes, this looks worth automating',
    text: 'You earn back the set-up cost within a year, even if things go less well than planned.',
  },
  maybe: {
    title: 'Maybe. Try it small first',
    text: 'You earn back the set-up cost within a year only if everything goes to plan. Test it with 20 real cases before you spend the money.',
  },
  no: {
    title: 'Probably not yet',
    text: 'It would take more than a year to earn back the set-up cost, or it never would. Automating only the slowest step is often the better start.',
  },
}

function duration(months: number | null): string {
  if (months === null) return 'Never'
  if (months === 0) return 'Right away'
  if (months > 60) return 'More than 5 years'
  return months + (months === 1 ? ' month' : ' months')
}

export function AutomationCalculator({bookingHref}: {bookingHref?: string | null}) {
  const id = useId()
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>('EUR')
  const [edited, setEdited] = useState(false)
  // Text values, so that a field can be empty while somebody is typing.
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(EXAMPLE).map(([key, value]) => [key, String(value)])))

  const input = {...EXAMPLE}
  const invalid = new Set<string>()
  for (const {key, max} of [...QUESTIONS, ...ASSUMPTIONS]) {
    const text = values[key].trim().replace(',', '.')
    const number = Number(text)
    if (text === '' || !Number.isFinite(number) || number < 0 || number > max) invalid.add(key)
    else input[key] = number
  }

  const plan = calculate(input)
  const cautiousInput = careful(input)
  const cautious = calculate(cautiousInput)
  const outcome = VERDICT[verdict(plan, cautious)]
  const money = (value: number) =>
    new Intl.NumberFormat('en-GB', {style: 'currency', currency, maximumFractionDigits: 0}).format(Math.round(value))
  const hours = (value: number) =>
    value.toLocaleString('en-GB', {maximumFractionDigits: Math.abs(value) < 10 ? 1 : 0}) + (value === 1 ? ' hour' : ' hours')
  const freed = plan.hoursBefore - plan.hoursAfter
  const saves = Math.round(plan.saving) > 0

  function field({key, label, hint, max, unit}: Field) {
    const fieldId = id + '-' + key
    const wrong = invalid.has(key)
    return (
      <div key={key} className={styles.field}>
        <label htmlFor={fieldId}>{label}</label>
        <span className={styles.input}>
          <input
            id={fieldId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={values[key]}
            aria-invalid={wrong ? true : undefined}
            aria-describedby={fieldId + '-hint'}
            onChange={(event) => {
              setEdited(true)
              setValues((current) => ({...current, [key]: event.target.value}))
            }}
          />
          <span aria-hidden="true">{unit === 'money' ? currency : UNITS[unit]}</span>
        </span>
        <span id={fieldId + '-hint'} className={styles.hint} data-error={wrong ? 'true' : undefined}>
          {wrong ? 'Please enter a number from 0 to ' + max.toLocaleString('en-GB') + '.' : hint}
        </span>
      </div>
    )
  }

  return (
    <div className={styles.calculator}>
      <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
        <div className={styles.formHead}>
          <h2>Your task</h2>
          <span className={styles.currency}>
            <label htmlFor={id + '-currency'}>Currency</label>
            <select id={id + '-currency'} value={currency}
              onChange={(event) => setCurrency(event.target.value as typeof currency)}>
              {CURRENCIES.map((code) => <option key={code}>{code}</option>)}
            </select>
          </span>
        </div>
        {QUESTIONS.map(field)}
        <details className={styles.assumptions} open={ASSUMPTIONS.some(({key}) => invalid.has(key)) || undefined}>
          <summary>
            <span>What we assume</span>
            <span className={styles.summaryText}>
              {input.percentAutomated}% runs without a person, {money(input.toolsPerMonth)} for software,{' '}
              {hours(input.careHoursPerMonth)} of upkeep a month. Open to change it.
            </span>
          </summary>
          <div className={styles.assumptionFields}>{ASSUMPTIONS.map(field)}</div>
        </details>
      </form>

      <section className={styles.result} aria-labelledby={id + '-result'} aria-live="polite">
        {invalid.size > 0 ? (
          <>
            <h2 id={id + '-result'}>One number is missing</h2>
            <p>Please correct the marked field. The result then appears here.</p>
          </>
        ) : (
          <>
            <p className={styles.badge}>{edited ? 'Your result' : 'Example: change the numbers to yours'}</p>
            <h2 id={id + '-result'}>{outcome.title}</h2>
            <p>{outcome.text}</p>
            <dl className={styles.figures}>
              <div>
                <dt>{freed >= 0 ? 'Time you get back' : 'Extra time needed'}</dt>
                <dd>{hours(Math.abs(freed))} <span>a month</span></dd>
              </div>
              <div>
                <dt>{saves ? 'Money you save' : 'Extra cost'}</dt>
                <dd>{money(Math.abs(plan.saving))} <span>a month</span></dd>
              </div>
              <div>
                <dt>Pays for itself after</dt>
                <dd>{duration(plan.months)}</dd>
              </div>
            </dl>
            <p className={styles.careful}>
              <strong>If it goes less well:</strong> the set-up costs 60% more, and only {cautiousInput.percentAutomated}%
              runs without a person. Then you {Math.round(cautious.saving) > 0
                ? <>save {money(cautious.saving)} a month and earn it back after {duration(cautious.months).toLowerCase()}.</>
                : <>save nothing, and the set-up cost never comes back.</>}
            </p>
            <details className={styles.working}>
              <summary>Show how we calculated this</summary>
              <table>
                <thead><tr><th scope="col">Cost per month</th><th scope="col">Today</th><th scope="col">Automated</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Your team&apos;s time</th><td>{money(plan.before)}</td><td>{money(plan.work)}</td></tr>
                  <tr><th scope="row">Upkeep</th><td>{money(0)}</td><td>{money(plan.care)}</td></tr>
                  <tr><th scope="row">Software</th><td>{money(0)}</td><td>{money(plan.tools)}</td></tr>
                  <tr className={styles.total}><th scope="row">Together</th><td>{money(plan.before)}</td><td>{money(plan.after)}</td></tr>
                </tbody>
              </table>
              <p>
                Time: {hours(plan.hoursBefore)} a month today, {hours(plan.hoursAfter)} afterwards.
                {saves && plan.build > 0 && <> Earned back: {money(plan.build)} set-up cost divided by {money(plan.saving)} saved a month.</>}
              </p>
            </details>
          </>
        )}
        <div className={styles.actions}>
          {bookingHref && <BookingLink href={bookingHref}>{BOOKING_LABEL}</BookingLink>}
          <Link className={'site-button ' + (bookingHref ? 'site-button-secondary' : 'site-button-primary')} href="/contact?topic=not-sure">
            {bookingHref ? 'Send a message' : 'Talk through your numbers'}
          </Link>
        </div>
        <p className={styles.small}>An estimate, not an offer. Your numbers stay in this browser; nothing is sent or saved.</p>
      </section>
    </div>
  )
}
