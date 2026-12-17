// Pure occurrence-date math — no React, no I/O. The server decides what is Due
// and posts it (ADR 0010 as amended by ADR 0013); the client only needs the
// next occurrence date, to offer skipping it ahead of time. Operates on SQL date
// strings ('YYYY-MM-DD'), which sort lexicographically, so all range checks are
// plain string comparisons and stay timezone-deterministic (mirrors
// @budget/domain/lib/period).

import {
  addDays,
  addMonths,
  formatYmd,
  nthWeekdayOfMonth,
  parseYmd,
} from '@budget/domain/lib/period'
import { MS_PER_DAY } from '@budget/domain/constants/period.constant'
import type {
  MonthlyRule,
  RecurringTransaction,
} from '@budget/domain/types/recurring.type'

function epochDay(date: string): number {
  const { year, month, day } = parseYmd(date)
  return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY)
}

// Legacy/defensive fallback for a monthly template whose monthlyRule is
// somehow missing (should be impossible post-migration — every monthly row is
// backfilled to a day-of-month rule) — derive one from firstDueDate's day so
// behavior degrades to the pre-nth-weekday rule rather than throwing.
function monthlyRuleFor(template: RecurringTransaction): MonthlyRule {
  return (
    template.monthlyRule ?? {
      type: 'day-of-month',
      day: Number(template.firstDueDate.slice(8, 10)),
    }
  )
}

function dateForMonthlyRule(
  rule: MonthlyRule,
  year: number,
  month: number,
): string {
  return rule.type === 'nth-weekday'
    ? nthWeekdayOfMonth(year, month, rule.weekday, rule.nth)
    : formatYmd(year, month, rule.day)
}

// The first monthly occurrence date on/after `from`, walking forward from
// firstDueDate's anchor month.
function nextMonthlyOccurrenceOnOrAfter(
  firstDueDate: string,
  rule: MonthlyRule,
  from: string,
): string {
  const first = parseYmd(firstDueDate)
  let year = first.year
  let month = first.month
  let date = dateForMonthlyRule(rule, year, month)
  while (date < from) {
    ;[year, month] = addMonths(year, month, 1)
    date = dateForMonthlyRule(rule, year, month)
  }
  return date
}

/**
 * The single next occurrence date on/after `from`. Used to show/skip an upcoming occurrence before it's due
 * (pre-emptive skip).
 */
export function nextOccurrenceOnOrAfter(
  template: RecurringTransaction,
  from: string,
): string {
  const start = template.firstDueDate > from ? template.firstDueDate : from

  if (template.frequency === 'monthly') {
    return nextMonthlyOccurrenceOnOrAfter(
      template.firstDueDate,
      monthlyRuleFor(template),
      start,
    )
  }

  return nextIntervalOccurrenceOnOrAfter(
    template.firstDueDate,
    start,
    intervalDaysFor(template),
  )
}

function intervalDaysFor(template: RecurringTransaction): number {
  return template.frequency === 'weekly' ? 7 : 14
}

function nextIntervalOccurrenceOnOrAfter(
  firstDueDate: string,
  from: string,
  intervalDays: number,
): string {
  const firstDay = epochDay(firstDueDate)
  const startOffset = Math.max(0, epochDay(from) - firstDay)
  const firstOffset = Math.ceil(startOffset / intervalDays) * intervalDays
  return addDays(firstDueDate, firstOffset)
}
