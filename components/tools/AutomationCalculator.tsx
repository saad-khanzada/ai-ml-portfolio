'use client'

import {useId, useState} from 'react'
import Link from 'next/link'
import {calculate, careful, EXAMPLE, verdict, type AutomationInput, type AutomationResult} from '@/lib/calculator'
import styles from './AutomationCalculator.module.css'

type Field = {
  key: keyof AutomationInput
  label: string
  hint: string
  max: number
  step?: number
  unit?: 'money' | '%' | 'min' | 'h'
}

const GROUPS: {title: string; fields: Field[]}[] = [
  {
    title: 'The task today',
    fields: [
      {key: 'minutesPerCase', label: 'Minutes per case', hint: 'Time ten real cases', max: 600, unit: 'min'},
      {key: 'casesPerMonth', label: 'Cases per month', hint: 'Average of the last three months', max: 100000},
      {key: 'hourCost', label: 'Cost of one hour of work', hint: 'Wage plus employer costs', max: 1000, unit: 'money'},
    ],
  },
  {
    title: 'After automation',
    fields: [
      {key: 'percentAutomated', label: 'Cases that run without handwork', hint: 'Test with 20 old cases, do not guess', max: 100, unit: '%'},
      {key: 'minutesChecking', label: 'Checking per automated case', hint: 'A look at the result also costs time', max: 600, step: 0.5, unit: 'min'},
    ],
  },
  {
    title: 'Building and running',
    fields: [
      {key: 'buildCost', label: 'One-time cost of building', hint: 'From an offer, or your own hours', max: 1000000, step: 50, unit: 'money'},
      {key: 'toolsPerMonth', label: 'Tools per month', hint: 'Automation tool, AI, messages', max: 100000, unit: 'money'},
      {key: 'careHoursPerMonth', label: 'Care per month', hint: 'Updates, errors, small changes', max: 500, step: 0.5, unit: 'h'},
      {key: 'careHourCost', label: 'Cost of one hour of care', hint: 'Provider or colleague', max: 1000, unit: 'money'},
    ],
  },
]

const CURRENCIES = ['EUR', 'USD', 'GBP', 'AUD', 'CAD', 'PKR'] as const

const VERDICT = {
  yes: {
    title: 'It looks worth it.',
    text: 'Even with careful numbers, the cost of building comes back within a year. The next step is a test with 20 real cases.',
  },
  maybe: {
    title: 'It depends on your assumptions.',
    text: 'The plan pays off within a year, the careful version does not. Test the share of automated cases before you spend money.',
  },
  no: {
    title: 'Not in this form.',
    text: 'It takes more than a year to pay off, or it never does. A smaller first version is often better: automate only the part that costs the most time.',
  },
}

export function AutomationCalculator() {
  const id = useId()
  const [currency, setCurrency] = useState<(typeof CURRENCIES)[number]>('EUR')
  // Text values, so that a field can be empty while somebody is typing.
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(EXAMPLE).map(([key, value]) => [key, String(value)])))

  const input = {...EXAMPLE}
  const invalid = new Set<string>()
  for (const {key, max} of GROUPS.flatMap((group) => group.fields)) {
    const text = values[key].trim().replace(',', '.')
    const number = Number(text)
    if (text === '' || !Number.isFinite(number) || number < 0 || number > max) invalid.add(key)
    else input[key] = number
  }

  const plan = calculate(input)
  const cautious = calculate(careful(input))
  const outcome = VERDICT[verdict(plan, cautious)]
  const money = (value: number) =>
    new Intl.NumberFormat('en-GB', {style: 'currency', currency, maximumFractionDigits: 0}).format(Math.round(value))
  const months = (result: AutomationResult) =>
    result.months === null ? 'Never' : result.months + (result.months === 1 ? ' month' : ' months')

  return (
    <div className={styles.calculator}>
      <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
        <div className={styles.currency}>
          <label htmlFor={id + '-currency'}>Currency</label>
          <select id={id + '-currency'} value={currency}
            onChange={(event) => setCurrency(event.target.value as typeof currency)}>
            {CURRENCIES.map((code) => <option key={code}>{code}</option>)}
          </select>
        </div>
        {GROUPS.map((group) => (
          <fieldset key={group.title}>
            <legend>{group.title}</legend>
            {group.fields.map((field) => {
              const fieldId = id + '-' + field.key
              const wrong = invalid.has(field.key)
              return (
                <div key={field.key} className={styles.field}>
                  <label htmlFor={fieldId}>{field.label}</label>
                  <span className={styles.input}>
                    <input
                      id={fieldId}
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={values[field.key]}
                      aria-invalid={wrong ? true : undefined}
                      aria-describedby={fieldId + '-hint'}
                      onChange={(event) => setValues((current) => ({...current, [field.key]: event.target.value}))}
                    />
                    {field.unit && <span aria-hidden="true">{field.unit === 'money' ? currency : field.unit}</span>}
                  </span>
                  <span id={fieldId + '-hint'} className={styles.hint} data-error={wrong ? 'true' : undefined}>
                    {wrong ? 'Please enter a number from 0 to ' + field.max.toLocaleString('en-GB') + '.' : field.hint}
                  </span>
                </div>
              )
            })}
          </fieldset>
        ))}
      </form>

      <section className={styles.result} aria-labelledby={id + '-result'} aria-live="polite">
        {invalid.size > 0 ? (
          <>
            <h2 id={id + '-result'}>One number is missing.</h2>
            <p>Please correct the marked field. The result then appears here.</p>
          </>
        ) : (
          <>
            <h2 id={id + '-result'}>{outcome.title}</h2>
            <p>{outcome.text}</p>
            <table>
              <thead>
                <tr><th scope="col">Per month</th><th scope="col">Your plan</th><th scope="col">Careful</th></tr>
              </thead>
              <tbody>
                <tr><th scope="row">Cost today</th><td>{money(plan.before)}</td><td>{money(cautious.before)}</td></tr>
                <tr><th scope="row">Cost afterwards</th><td>{money(plan.after)}</td><td>{money(cautious.after)}</td></tr>
                <tr><th scope="row">Saving</th><td>{money(plan.saving)}</td><td>{money(cautious.saving)}</td></tr>
                <tr><th scope="row">Cost of building</th><td>{money(plan.build)}</td><td>{money(cautious.build)}</td></tr>
                <tr className={styles.total}><th scope="row">Pays off after</th><td>{months(plan)}</td><td>{months(cautious)}</td></tr>
              </tbody>
            </table>
            <p className={styles.small}>
              Today the task takes {plan.hoursBefore.toLocaleString('en-GB', {maximumFractionDigits: 1})} hours a month.
              &quot;Careful&quot; means 60 percent more for building and 20 percentage points fewer automated cases,
              because plans are usually too friendly.
            </p>
          </>
        )}
        <Link className="site-button site-button-primary" href="/contact?topic=not-sure">
          Talk through your numbers <span aria-hidden="true">{'→'}</span>
        </Link>
        <p className={styles.small}>Your numbers stay in this browser. Nothing is sent or saved.</p>
      </section>
    </div>
  )
}
