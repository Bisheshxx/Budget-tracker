import { describe, expect, it } from 'vitest'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import {
  firstPostingOptions,
  newRecurringValues,
  postingToast,
  repeatFields,
  repeatOf,
  schedulePreview,
  templateLine,
} from '@/features/recurring/utils/recurring-screen.util'

const TODAY = '2026-12-25'

describe('repeats', () => {
  it('reads and writes the two form fields as one choice', () => {
    for (const repeat of [
      'weekly',
      'fortnightly',
      'monthly',
      'nth-weekday',
    ] as const) {
      expect(repeatOf(repeatFields(repeat))).toBe(repeat)
    }
  })

  it('ignores a leftover weekday rule when not monthly', () => {
    expect(
      repeatOf({ frequency: 'weekly', monthlyRuleType: 'nth-weekday' }),
    ).toBe('weekly')
  })
})

describe('firstPostingOptions', () => {
  const dates = (today: string) =>
    firstPostingOptions(today, 'en-US').map((option) => option.value)

  it('offers tomorrow, the next 1st and the next 15th, soonest first', () => {
    expect(dates(TODAY)).toEqual(['2026-12-26', '2027-01-01', '2027-01-15'])
    expect(dates('2026-12-10')).toEqual([
      '2026-12-11',
      '2026-12-15',
      '2027-01-01',
    ])
  })

  it('never offers the same day twice', () => {
    expect(dates('2026-12-31')).toEqual(['2027-01-01', '2027-01-15'])
  })
})

describe('schedulePreview', () => {
  const values = { ...newRecurringValues(TODAY), amount: '49.99' }
  const preview = (changes: Partial<typeof values>) =>
    schedulePreview({ ...values, ...changes }, 'USD', TODAY, 'en-US')

  it('says what will happen and when it starts', () => {
    expect(preview({})).toBe(
      'Takes $49.99 every month, first on Jan 1. It posts itself; undo any posting from its transaction.',
    )
    expect(preview({ kind: 'income', frequency: 'weekly' })).toMatch(
      /^Adds \$49\.99 every week, /,
    )
  })

  it('works out the first of a weekday rule', () => {
    const byWeekday = repeatFields('nth-weekday')
    expect(
      preview({ ...byWeekday, monthlyNth: '1', monthlyWeekday: '5' }),
    ).toContain('Friday, first on Jan 1.')
    expect(
      preview({ ...byWeekday, monthlyNth: '-1', monthlyWeekday: '4' }),
    ).toContain('Thursday, first on Dec 31.')
  })

  it('waits for an amount', () => {
    expect(preview({ amount: '' })).toBe('Enter an amount to see the schedule.')
  })
})

describe('postingToast', () => {
  it('names it and how often', () => {
    expect(postingToast('Gym', repeatFields('fortnightly'))).toBe(
      'Gym will post every 2 weeks',
    )
  })
})

describe('templateLine', () => {
  const rent = {
    name: 'Rent',
    kind: 'expense',
    frequency: 'monthly',
    monthlyRule: { type: 'day-of-month', day: 5 },
    firstDueDate: '2026-01-05',
    active: true,
  } as RecurringTransaction

  it('shows how often, the next date and who added it', () => {
    expect(templateLine(rent, TODAY, null, 'en-US')).toBe(
      'Monthly · next Jan 5',
    )
    expect(templateLine(rent, TODAY, 'Sam', 'en-US')).toBe(
      'Monthly · next Jan 5 · Sam',
    )
  })

  it('has no next date once deactivated', () => {
    expect(templateLine({ ...rent, active: false }, TODAY, null)).toBe(
      'Monthly · stopped',
    )
  })
})
