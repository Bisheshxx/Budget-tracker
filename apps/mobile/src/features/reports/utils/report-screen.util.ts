import { addDays } from '@budget/domain/lib/period'
import type { WeekSlice } from '@budget/domain/types/report.type'
import type { CategorySpend } from '@budget/domain/types/transaction.type'
import type { Range } from '@budget/domain/utils/range.util'

/** The Custom view's starting range: the last 30 days, today included. */
export function defaultCustomRange(today: string): Range {
  return { from: addDays(today, -29), to: today }
}

/** Move one end of the range; the other follows when they would cross. */
export function moveRange(
  range: Range,
  end: 'from' | 'to',
  date: string,
): Range {
  if (end === 'from') {
    return { from: date, to: date > range.to ? date : range.to }
  }
  return { from: date < range.from ? date : range.from, to: date }
}

/** Each week's bars as shares (0–1) of the tallest one. */
export function weekBars(weeks: readonly WeekSlice[]) {
  const tallest = Math.max(
    0,
    ...weeks.flatMap((week) => [week.incomeCents, week.expensesCents]),
  )
  const share = (cents: number) => (tallest === 0 ? 0 : cents / tallest)
  return weeks.map((week, index) => ({
    key: week.weekStart,
    label: `Wk ${index + 1}`,
    incomeCents: week.incomeCents,
    expensesCents: week.expensesCents,
    income: share(week.incomeCents),
    expenses: share(week.expensesCents),
  }))
}

/**
 * The spending by category as consecutive slices of a circle of
 * `circumference`: each one's length and where it starts.
 */
export function donutSlices(
  breakdown: readonly CategorySpend[],
  circumference: number,
) {
  const total = breakdown.reduce((sum, spend) => sum + spend.amountCents, 0)
  let start = 0
  return breakdown.map((spend) => {
    const share = total === 0 ? 0 : spend.amountCents / total
    const slice = {
      ...spend,
      key: spend.categoryId ?? 'uncategorized',
      share,
      percentLabel: percentLabel(share),
      length: share * circumference,
      offset: start,
    }
    start += slice.length
    return slice
  })
}

/** "23%", or "<1%" for a sliver that would otherwise read as nothing. */
function percentLabel(share: number): string {
  if (share > 0 && share < 0.01) return '<1%'
  return `${Math.round(share * 100)}%`
}
