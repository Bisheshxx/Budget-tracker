import { formatDateLabel } from '@budget/domain/utils/range.util'
import { describe, expect, it } from 'vitest'
import type { RecentlyPostedItem } from '@budget/api/recurring/IRecurringTransactionRepository'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import {
  postedLine,
  scheduleFields,
  templateLines,
} from '@/features/recurring/utils/recurring-screen.util'

const rent = {
  name: 'Rent',
  kind: 'expense',
  frequency: 'monthly',
  monthlyRule: { type: 'day-of-month', day: 5 },
  firstDueDate: '2026-01-05',
  active: true,
} as RecurringTransaction

describe('templateLines', () => {
  it('shows the schedule, the next date and who added it', () => {
    const lines = templateLines(rent, '2026-11-20', 'Sam')
    expect(lines[0]).toMatch(/Monthly on the 5th/)
    expect(lines.slice(1)).toEqual([
      `Next: ${formatDateLabel('2026-12-05')}`,
      'Added by Sam',
    ])
  })

  it('has no next date once deactivated', () => {
    expect(
      templateLines({ ...rent, active: false }, '2026-11-20', null),
    ).toHaveLength(1)
  })
})

describe('scheduleFields', () => {
  it('asks for a first due date unless it is an nth weekday', () => {
    expect(
      scheduleFields({ frequency: 'weekly', monthlyRuleType: 'nth-weekday' }),
    ).toEqual({ monthlyRule: false, nthWeekday: false, firstDueDate: true })
    expect(
      scheduleFields({ frequency: 'monthly', monthlyRuleType: 'day-of-month' }),
    ).toEqual({ monthlyRule: true, nthWeekday: false, firstDueDate: true })
    expect(
      scheduleFields({ frequency: 'monthly', monthlyRuleType: 'nth-weekday' }),
    ).toEqual({ monthlyRule: true, nthWeekday: true, firstDueDate: false })
  })
})

describe('postedLine', () => {
  const item = (note: string | null) =>
    ({
      recurringTransaction: rent,
      occurrence: { occurrenceDate: '2026-11-05' },
      transaction: { note },
    }) as RecentlyPostedItem

  it('adds the note only when it says more than the name', () => {
    const posted = formatDateLabel('2026-11-05')
    expect(postedLine(item('Rent'))).toBe(posted)
    expect(postedLine(item(null))).toBe(posted)
    expect(postedLine(item('Late fee'))).toBe(`${posted} · Late fee`)
  })
})
