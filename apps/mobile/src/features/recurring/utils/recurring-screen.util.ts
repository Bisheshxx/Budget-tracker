import {
  addDays,
  addMonths,
  formatYmd,
  nthWeekdayOfMonth,
  parseYmd,
} from '@budget/domain/lib/period'
import { nextOccurrenceOnOrAfter } from '@budget/ledger/recurring/due'
import {
  BLANK_RECURRING,
  NTH_OPTIONS,
  WEEKDAY_OPTIONS,
} from '@budget/ledger/recurring/recurring-form.util'
import type { RecurringFormValues } from '@budget/ledger/recurring/recurring.schema'
import type {
  MonthlyNth,
  RecurringTransaction,
} from '@budget/domain/types/recurring.type'
import { typedCents } from '@/shared/utils/amount-text.util'
import { shortDate } from '@/shared/utils/date-text.util'
import { money } from '@/shared/utils/money-text.util'

/** How often, as one choice: the schema splits the monthly ones in two. */
export type Repeat = 'weekly' | 'fortnightly' | 'monthly' | 'nth-weekday'

export const REPEAT_OPTIONS: readonly { value: Repeat; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'fortnightly', label: 'Every 2 weeks' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'nth-weekday', label: 'Monthly by weekday' },
]

const EVERY: Record<Repeat, string> = {
  weekly: 'every week',
  fortnightly: 'every 2 weeks',
  monthly: 'every month',
  'nth-weekday': 'every month',
}

export function repeatOf(
  values: Pick<RecurringFormValues, 'frequency' | 'monthlyRuleType'>,
): Repeat {
  const byWeekday =
    values.frequency === 'monthly' && values.monthlyRuleType === 'nth-weekday'
  return byWeekday ? 'nth-weekday' : values.frequency
}

/** The form's fields behind a choice of how often. */
export function repeatFields(repeat: Repeat) {
  return {
    frequency: repeat === 'nth-weekday' ? ('monthly' as const) : repeat,
    monthlyRuleType:
      repeat === 'nth-weekday'
        ? ('nth-weekday' as const)
        : ('day-of-month' as const),
  }
}

/** The next date after `today` that falls on a day of the month. */
function nextDayOfMonth(today: string, day: number): string {
  const { year, month } = parseYmd(today)
  const date = formatYmd(year, month, day)
  if (date > today) return date
  const [nextYear, nextMonth] = addMonths(year, month, 1)
  return formatYmd(nextYear, nextMonth, day)
}

/** The first postings one tap away: tomorrow, the next 1st and the next 15th. */
export function firstPostingOptions(today: string, locale?: string) {
  const tomorrow = addDays(today, 1)
  const others = [nextDayOfMonth(today, 1), nextDayOfMonth(today, 15)]
    .filter((date) => date !== tomorrow)
    .sort()
  return [
    { value: tomorrow, label: 'Tomorrow' },
    ...others.map((date) => ({ value: date, label: shortDate(date, locale) })),
  ]
}

/** A new template: monthly from the next 1st, like most rents and salaries. */
export function newRecurringValues(today: string): RecurringFormValues {
  return {
    ...BLANK_RECURRING,
    firstDueDate: nextDayOfMonth(today, 1),
    monthlyNth: '1',
    monthlyWeekday: '1',
  }
}

type Weekday = Extract<
  RecurringTransaction['monthlyRule'],
  { type: 'nth-weekday' }
>['weekday']

/** The first posting the form's values lead to. */
function firstPosting(values: RecurringFormValues, today: string): string {
  if (repeatOf(values) !== 'nth-weekday') {
    return (values.firstDueDate as string) || today
  }
  const weekday = Number(values.monthlyWeekday) as Weekday
  const nth = Number(values.monthlyNth) as MonthlyNth
  const { year, month } = parseYmd(today)
  const date = nthWeekdayOfMonth(year, month, weekday, nth)
  return date >= today
    ? date
    : nthWeekdayOfMonth(...addMonths(year, month, 1), weekday, nth)
}

const optionLabel = (
  options: readonly { value: string; label: string }[],
  value: unknown,
) => options.find((option) => option.value === value)?.label ?? ''

/** What the schedule being typed will do, in a sentence. */
export function schedulePreview(
  values: RecurringFormValues,
  currency: string,
  today: string,
  locale?: string,
): string {
  const cents = typedCents(values.amount)
  if (cents === null) return 'Enter an amount to see the schedule.'
  const repeat = repeatOf(values)
  const verb = values.kind === 'income' ? 'Adds' : 'Takes'
  const onDay =
    repeat === 'nth-weekday'
      ? ` on the ${optionLabel(NTH_OPTIONS, values.monthlyNth).toLowerCase()} ${optionLabel(WEEKDAY_OPTIONS, values.monthlyWeekday)}`
      : ''
  const first = shortDate(firstPosting(values, today), locale)
  return `${verb} ${money(cents, currency)} ${EVERY[repeat]}${onDay}, first on ${first}. It posts itself; undo any posting from its transaction.`
}

/** The message once a new one is saved. */
export function postingToast(
  name: string,
  values: Pick<RecurringFormValues, 'frequency' | 'monthlyRuleType'>,
): string {
  return `${name} will post ${EVERY[repeatOf(values)]}`
}

/** The line under a template's name, e.g. "Monthly · next Jan 1 · Sam". */
export function templateLine(
  template: RecurringTransaction,
  today: string,
  owner: string | null,
  locale?: string,
): string {
  const often = optionLabel(REPEAT_OPTIONS, template.frequency)
  const next = shortDate(nextOccurrenceOnOrAfter(template, today), locale)
  return [often, template.active ? `next ${next}` : 'stopped', owner]
    .filter(Boolean)
    .join(' · ')
}
