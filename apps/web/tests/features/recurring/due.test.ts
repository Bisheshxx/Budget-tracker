import { describe, expect, it } from 'vitest'
import { nextOccurrenceOnOrAfter } from '#/features/recurring/due.ts'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'

// June 2026 starts on a Monday (getUTCDay === 1), so Mondays fall on the 1st,
// 8th, 15th, 22nd, and 29th — used by the weekly cases below. Fridays fall on
// the 5th, 12th, 19th, and 26th (June 2026 has exactly 4 Fridays).

function makeTemplate(
  overrides: Partial<RecurringTransaction> = {},
): RecurringTransaction {
  return {
    id: 're-1',
    householdId: 'house-1',
    createdBy: 'profile-1',
    categoryId: 'cat-1',
    name: 'Rent',
    amountCents: 120000,
    kind: 'expense',
    frequency: 'monthly',
    monthlyRule: { type: 'day-of-month', day: 5 },
    firstDueDate: '2026-06-05',
    active: true,
    createdAt: '2026-06-01T00:00:00.000Z',
    deactivatedAt: null,
    ...overrides,
  }
}

describe('nextOccurrenceOnOrAfter', () => {
  it('returns the same date when it is on/after from (weekly)', () => {
    const template = makeTemplate({
      frequency: 'weekly',
      monthlyRule: null,
      firstDueDate: '2026-06-01',
    })

    expect(nextOccurrenceOnOrAfter(template, '2026-06-10')).toBe('2026-06-15')
  })

  it('returns a future date beyond today (unbounded, unlike computeDue)', () => {
    const template = makeTemplate({
      frequency: 'monthly',
      monthlyRule: { type: 'day-of-month', day: 5 },
      firstDueDate: '2026-06-05',
    })

    expect(nextOccurrenceOnOrAfter(template, '2026-06-06')).toBe('2026-07-05')
  })

  it('resolves an nth-weekday rule', () => {
    const template = makeTemplate({
      frequency: 'monthly',
      monthlyRule: { type: 'nth-weekday', weekday: 5, nth: -1 },
      firstDueDate: '2026-06-26',
    })

    expect(nextOccurrenceOnOrAfter(template, '2026-06-27')).toBe('2026-07-31')
  })
})
