import { addDays, parseYmd } from '@budget/domain/lib/period'
import type { PeriodRange } from '@budget/domain/lib/period'

/** A day without its year, e.g. "Dec 1", in the phone's own order. */
export function shortDate(ymd: string, locale?: string): string {
  const { year, month, day } = parseYmd(ymd)
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
  }).format(new Date(year, month - 1, day))
}

/** Two days, both included, e.g. "Dec 1 – Dec 31". */
export function shortRange(from: string, to: string, locale?: string): string {
  return `${shortDate(from, locale)} – ${shortDate(to, locale)}`
}

/** A half-open range as the days it covers, e.g. "Dec 1 – Dec 31". */
export function shortPeriod(range: PeriodRange, locale?: string): string {
  return shortRange(range.start, addDays(range.end, -1), locale)
}
