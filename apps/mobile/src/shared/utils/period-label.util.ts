import {
  addDays,
  daysIntoPeriod,
  resolvePeriod,
} from '@budget/domain/lib/period'
import { ordinal } from '@budget/domain/utils/ordinal.util'

/** What a Period start day means, as a sentence. */
export function periodRun(startDay: number): string {
  return startDay === 1
    ? 'From the 1st to the last day of each month'
    : `From the ${ordinal(startDay)} to the ${ordinal(startDay - 1)} of the next month`
}

/** How much of the Period is left, e.g. "8 days left". */
export function daysLeftLabel(today: string, startDay: number): string {
  const lastDay = addDays(resolvePeriod(today, startDay).end, -1)
  const left =
    daysIntoPeriod(lastDay, startDay) - daysIntoPeriod(today, startDay)
  if (left === 0) return 'last day'
  return left === 1 ? '1 day left' : `${left} days left`
}
