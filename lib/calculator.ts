// Same method as the article "Is This Automation Worth It? Calculate Before You
// Build". Change both together, so the numbers stay the same.

export type AutomationInput = {
  minutesPerCase: number
  casesPerMonth: number
  hourCost: number
  /** 0 to 100: cases that only need a short check. */
  percentAutomated: number
  minutesChecking: number
  buildCost: number
  toolsPerMonth: number
  careHoursPerMonth: number
  careHourCost: number
}

export type AutomationResult = {
  hoursBefore: number
  before: number
  after: number
  saving: number
  build: number
  /** Null when the automation costs as much as it saves, or more. */
  months: number | null
}

/** The example of the article: 60 inquiries, 12 minutes each. */
export const EXAMPLE: AutomationInput = {
  minutesPerCase: 12,
  casesPerMonth: 60,
  hourCost: 30,
  percentAutomated: 70,
  minutesChecking: 2,
  buildCost: 1500,
  toolsPerMonth: 25,
  careHoursPerMonth: 1.5,
  careHourCost: 60,
}

export function calculate(t: AutomationInput): AutomationResult {
  const hoursBefore = (t.minutesPerCase * t.casesPerMonth) / 60
  const before = hoursBefore * t.hourCost
  const automated = t.casesPerMonth * (t.percentAutomated / 100)
  const byHand = (((t.casesPerMonth - automated) * t.minutesPerCase) / 60) * t.hourCost
  const checking = ((automated * t.minutesChecking) / 60) * t.hourCost
  const after = byHand + checking + t.careHoursPerMonth * t.careHourCost + t.toolsPerMonth
  const saving = before - after
  return {
    hoursBefore,
    before,
    after,
    saving,
    build: t.buildCost,
    months: saving > 0 ? Math.ceil(t.buildCost / saving) : null,
  }
}

/** Plans are friendly: 60 percent more building cost, and 20 points fewer automated cases. */
export function careful(t: AutomationInput): AutomationInput {
  return {
    ...t,
    buildCost: t.buildCost * 1.6,
    percentAutomated: Math.max(0, t.percentAutomated - 20),
  }
}

export type Verdict = 'yes' | 'maybe' | 'no'

/** Yes: pays off within a year even with careful numbers. Maybe: only according to the plan. */
export function verdict(plan: AutomationResult, cautious: AutomationResult): Verdict {
  if (cautious.months !== null && cautious.months <= 12) return 'yes'
  if (plan.months !== null && plan.months <= 12) return 'maybe'
  return 'no'
}
