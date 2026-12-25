import { nextOccurrenceOnOrAfter } from '@budget/ledger/recurring/due'
import { describeSchedule } from '@budget/ledger/recurring/recurring.schema'
import type { RecurringFormValues } from '@budget/ledger/recurring/recurring.schema'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import type { RecentlyPostedItem } from '@budget/api/recurring/IRecurringTransactionRepository'

/** The lines under a template's name: schedule, next date, who added it. */
export function templateLines(
  template: RecurringTransaction,
  today: string,
  owner: string | null,
): string[] {
  const lines = [describeSchedule(template)]
  if (template.active) {
    lines.push(`Next: ${nextOccurrenceOnOrAfter(template, today)}`)
  }
  if (owner) lines.push(`Added by ${owner}`)
  return lines
}

/** Which schedule fields the form shows for what has been chosen so far. */
export function scheduleFields(
  values: Pick<RecurringFormValues, 'frequency' | 'monthlyRuleType'>,
): { monthlyRule: boolean; nthWeekday: boolean; firstDueDate: boolean } {
  const monthlyRule = values.frequency === 'monthly'
  const nthWeekday = monthlyRule && values.monthlyRuleType === 'nth-weekday'
  return { monthlyRule, nthWeekday, firstDueDate: !nthWeekday }
}

/** The line under an auto-posted entry's name. */
export function postedLine(item: RecentlyPostedItem): string {
  const { note } = item.transaction
  const date = item.occurrence.occurrenceDate
  return note && note !== item.recurringTransaction.name
    ? `${date} · ${note}`
    : date
}
