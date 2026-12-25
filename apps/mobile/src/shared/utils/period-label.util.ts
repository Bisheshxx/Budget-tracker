import { addDays, resolvePeriod } from '@budget/domain/lib/period'
import { formatRangeLabel } from '@budget/domain/utils/range.util'

/** The current Period for a start day, e.g. "5 Nov 2026 – 4 Dec 2026". */
export function currentPeriodLabel(today: string, startDay: unknown): string {
  const { start, end } = resolvePeriod(today, Number(startDay) || 1)
  return formatRangeLabel({ from: start, to: addDays(end, -1) })
}
