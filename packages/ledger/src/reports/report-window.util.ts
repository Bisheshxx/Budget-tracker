import {
  addDays,
  dayDiff,
  previousCalendarMonth,
  previousPeriod,
  previousRange,
  resolveCalendarMonth,
  resolveCalendarWeek,
  resolvePeriod,
} from '@budget/domain/lib/period'
import type { PeriodRange } from '@budget/domain/lib/period'
import type { ReportView } from '@budget/domain/types/report.type'

export interface ReportWindowInput {
  view: ReportView
  today: string
  startDay: number
  weekStartDay?: number
  /** Required by the custom view. */
  customRange?: PeriodRange
}

/** The days a view reports on, and the ones it compares them with. */
export function reportWindows({
  view,
  today,
  startDay,
  weekStartDay,
  customRange,
}: ReportWindowInput): { current: PeriodRange; previous: PeriodRange } {
  switch (view) {
    case 'period':
      return {
        current: resolvePeriod(today, startDay),
        previous: previousPeriod(today, startDay),
      }
    case 'calendar-month':
      return {
        current: resolveCalendarMonth(today),
        previous: previousCalendarMonth(today),
      }
    case 'calendar-week': {
      const current = resolveCalendarWeek(today, weekStartDay)
      return { current, previous: previousRange(current) }
    }
    case 'custom':
      if (!customRange) throw new Error('custom view requires a customRange')
      return { current: customRange, previous: previousRange(customRange) }
  }
}

/**
 * The day entries must reach back past for a window to be worth comparing
 * with: its middle. Someone who started in its last days has almost nothing
 * there, and the change would read as thousands of percent.
 */
export function trendCutoff({ start, end }: PeriodRange): string {
  return addDays(start, Math.ceil(dayDiff(start, end) / 2))
}
