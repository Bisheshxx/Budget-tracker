import {
  MONTHLY_RULE_TYPES,
  RECURRING_FREQUENCIES,
  RECURRING_KINDS,
} from './recurring.constant'
import type { RecurringFormValues } from './recurring.schema'

// The choices, defaults and confirmation copy of the Recurring screens, the
// same in every app.

function capitalize(s: string): string {
  return s[0].toUpperCase() + s.slice(1)
}

export const KIND_OPTIONS = RECURRING_KINDS.map((k) => ({
  value: k,
  label: capitalize(k),
}))

export const FREQUENCY_OPTIONS = RECURRING_FREQUENCIES.map((f) => ({
  value: f,
  label: capitalize(f),
}))

export const MONTHLY_RULE_OPTIONS = MONTHLY_RULE_TYPES.map((t) => ({
  value: t,
  label: t === 'day-of-month' ? 'A day of the month' : 'A weekday of the month',
}))

export const WEEKDAY_OPTIONS = [
  { value: '0', label: 'Sunday' },
  { value: '1', label: 'Monday' },
  { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' },
  { value: '4', label: 'Thursday' },
  { value: '5', label: 'Friday' },
  { value: '6', label: 'Saturday' },
]

export const NTH_OPTIONS = [
  { value: '1', label: '1st' },
  { value: '2', label: '2nd' },
  { value: '3', label: '3rd' },
  { value: '4', label: '4th' },
  { value: '-1', label: 'Last' },
]

export const BLANK_RECURRING: RecurringFormValues = {
  name: '',
  categoryId: '',
  amount: '',
  kind: 'expense',
  frequency: 'monthly',
  monthlyRuleType: 'day-of-month',
  firstDueDate: '',
  monthlyWeekday: '',
  monthlyNth: '',
}

export type RecurringAction = 'deactivate' | 'delete'

/** What the confirmation says before a template is stopped or removed. */
export function recurringActionCopy(
  action: RecurringAction,
  name: string,
  hasConfirmedHistory: boolean,
): { title: string; description: string } {
  if (action === 'delete') {
    return {
      title: `Delete ${name}?`,
      description: hasConfirmedHistory
        ? 'This permanently removes the template. Transactions it already posted are kept, unlinked from the template, and still count in your Cashflow.'
        : 'This permanently removes the template.',
    }
  }
  return {
    title: `Deactivate ${name}?`,
    description:
      "This stops it from posting upcoming occurrences. Its history is kept for your reports — you won't lose any past spending.",
  }
}
