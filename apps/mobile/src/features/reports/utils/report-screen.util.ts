import {
  addDays,
  previousCalendarMonth,
  previousRange,
  resolveCalendarMonth,
  resolveCalendarWeek,
  resolvePeriod,
  ymdToDate,
} from '@budget/domain/lib/period'
import { shortDate, shortPeriod } from '@/shared/utils/date-text.util'
import { rangeToBounds } from '@budget/domain/utils/range.util'
import type { PeriodRange } from '@budget/domain/lib/period'
import type { ReportView, WeekSlice } from '@budget/domain/types/report.type'
import type { CategorySpend } from '@budget/domain/types/transaction.type'
import type { Range } from '@budget/domain/utils/range.util'

/** The Custom view's starting range: the last 30 days, today included. */
export function defaultCustomRange(today: string): Range {
  return { from: addDays(today, -29), to: today }
}

/** The custom ranges one tap away. */
export function customRanges(
  today: string,
  locale?: string,
): { label: string; range: Range }[] {
  const { start } = previousCalendarMonth(today)
  const month = monthName(start, locale)
  return [
    { label: 'Last 30 days', range: defaultCustomRange(today) },
    { label: 'Last 7 days', range: { from: addDays(today, -6), to: today } },
    { label: `Since the start of ${month}`, range: { from: start, to: today } },
  ]
}

function monthName(ymd: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'long' }).format(
    ymdToDate(ymd),
  )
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

/** The days a view covers, and what its total is called. */
export function reportWindow(
  view: ReportView,
  {
    today,
    periodStartDay,
    weekStartDay,
    custom,
    locale,
  }: {
    today: string
    periodStartDay: number
    weekStartDay: number
    custom: Range
    locale?: string
  },
): { heading: string; days: PeriodRange } {
  switch (view) {
    case 'period':
      return {
        heading: 'Spent this Period',
        days: resolvePeriod(today, periodStartDay),
      }
    case 'calendar-month':
      return {
        heading: `Spent in ${monthName(today, locale)}`,
        days: resolveCalendarMonth(today),
      }
    case 'calendar-week':
      return {
        heading: 'Spent this week',
        days: resolveCalendarWeek(today, weekStartDay),
      }
    case 'custom':
      return { heading: 'Spent in this range', days: rangeToBounds(custom) }
  }
}

/** The tallest bar, and the shortest one that still shows. */
const CHART_BAR_MAX = 150
const CHART_BAR_MIN = 6

/** Bar heights in points, all to the scale of the tallest. */
function scaleTo(amounts: readonly number[]) {
  const tallest = Math.max(1, ...amounts)
  return (cents: number) =>
    cents > 0
      ? Math.max(CHART_BAR_MIN, Math.round((cents / tallest) * CHART_BAR_MAX))
      : 0
}

export interface ChartBar {
  key: string
  label: string
  /** The days it covers, for when it is opened. */
  days: string
  /** The bar that is this window's spending. */
  spentCents: number
  spentHeight: number
  /** What it is drawn against: income, or last week's spending. */
  otherCents: number
  otherHeight: number
}

/** A pair of bars per week: what came in and what was spent. */
export function weekBars(
  weeks: readonly WeekSlice[],
  locale?: string,
): ChartBar[] {
  const height = scaleTo(
    weeks.flatMap((week) => [week.incomeCents, week.expensesCents]),
  )
  return weeks.map((week, index) => ({
    key: week.weekStart,
    label: `Wk ${index + 1}`,
    days: shortPeriod({ start: week.weekStart, end: week.weekEnd }, locale),
    spentCents: week.expensesCents,
    spentHeight: height(week.expensesCents),
    otherCents: week.incomeCents,
    otherHeight: height(week.incomeCents),
  }))
}

type DailySpending = Record<string, number | undefined>

/** A bar per day of a week, over the same day of the week before. */
export function dayBars(
  week: PeriodRange,
  current: DailySpending | null,
  previous: DailySpending | null,
  locale?: string,
): ChartBar[] {
  const before = previousRange(week)
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(week.start, i)
    return {
      date,
      spent: current?.[date] ?? 0,
      other: previous?.[addDays(before.start, i)] ?? 0,
    }
  })
  const height = scaleTo(days.flatMap((day) => [day.spent, day.other]))
  return days.map(({ date, spent, other }) => ({
    key: date,
    label: weekday.format(ymdToDate(date)),
    days: shortDate(date, locale),
    spentCents: spent,
    spentHeight: height(spent),
    otherCents: other,
    otherHeight: height(other),
  }))
}

/** The space between the donut's slices. */
const SLICE_GAP = 3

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
      length: Math.max(share * circumference - SLICE_GAP, 1),
      offset: start,
    }
    start += share * circumference
    return slice
  })
}

/** Which slice a point is on, measured from the donut's centre; null for none. */
export function sliceAt<TSlice extends { offset: number; share: number }>(
  slices: readonly TSlice[],
  point: { x: number; y: number },
  ring: { circumference: number; inner: number; outer: number },
): TSlice | null {
  const distance = Math.hypot(point.x, point.y)
  if (distance < ring.inner || distance > ring.outer) return null
  // Clockwise from twelve o'clock, as the slices are drawn.
  const turn = Math.atan2(point.x, -point.y) / (2 * Math.PI)
  const along = (turn < 0 ? turn + 1 : turn) * ring.circumference
  return (
    slices.find(
      ({ offset, share }) =>
        along >= offset && along < offset + share * ring.circumference,
    ) ?? null
  )
}

/** "23%", or "<1%" for a sliver that would otherwise read as nothing. */
function percentLabel(share: number): string {
  if (share > 0 && share < 0.01) return '<1%'
  return `${Math.round(share * 100)}%`
}
