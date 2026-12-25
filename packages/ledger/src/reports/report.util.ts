import type { Delta, ReportView } from '@budget/domain/types/report.type'

/** How a report's copy names the window its view covers. */
export const REPORT_WINDOW_PHRASE: Record<ReportView, string> = {
  period: 'this Period',
  'calendar-month': 'this month',
  'calendar-week': 'this week',
  custom: 'in this range',
}

/** The change as a percentage, e.g. "+18%"; "new" when there is no base. */
export function deltaPercentLabel(delta: Delta): string {
  const { deltaPercent } = delta
  if (deltaPercent === null) return 'new'
  return `${deltaPercent > 0 ? '+' : ''}${Math.round(deltaPercent * 100)}%`
}

/**
 * How a change reads: spending more is expense-toned, earning more is
 * income-toned, and no change is neutral.
 */
export function deltaTone(
  delta: Delta,
  direction: 'spend' | 'earn',
): 'income' | 'expense' | 'neutral' {
  if (delta.deltaCents === 0) return 'neutral'
  const isUp = delta.deltaCents > 0
  return isUp === (direction === 'spend') ? 'expense' : 'income'
}
