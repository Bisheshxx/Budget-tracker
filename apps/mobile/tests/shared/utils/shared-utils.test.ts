import { describe, expect, it } from 'vitest'
import type { Delta } from '@budget/domain/types/report.type'
import type { Transaction } from '@budget/domain/types/transaction.type'
import {
  entryDateOptions,
  entryFormValues,
  entryNote,
  latestEntryDate,
} from '@/shared/utils/entry-form.util'
import { cleanAmount, typedCents } from '@/shared/utils/amount-text.util'
import { spendingChange } from '@/shared/utils/change.util'
import { shortDate, shortPeriod } from '@/shared/utils/date-text.util'
import { initialsOf } from '@/shared/utils/initials.util'
import { money } from '@/shared/utils/money-text.util'
import { daysLeftLabel, periodRun } from '@/shared/utils/period-label.util'
import {
  matchTimeZones,
  suggestedZones,
  zoneCity,
  zoneOffset,
} from '@/shared/utils/time-zone-search.util'

describe('entryFormValues', () => {
  const today = '2026-11-20'

  it('starts a new entry as spending today, with any defaults on top', () => {
    expect(entryFormValues({ today })).toEqual({
      amount: '',
      type: 'expense',
      categoryId: '',
      transactionDate: today,
      note: '',
    })
    expect(
      entryFormValues({ today, defaults: { type: 'income' } }),
    ).toMatchObject({ type: 'income', transactionDate: today })
  })

  it("starts an edit from the entry's own values", () => {
    const transaction = {
      amountCents: 1250,
      type: 'income',
      categoryId: null,
      transactionDate: '2026-11-02',
      note: 'Refund',
    } as Transaction
    expect(entryFormValues({ today, transaction })).toEqual({
      amount: '12.5',
      type: 'income',
      categoryId: '',
      transactionDate: '2026-11-02',
      note: 'Refund',
    })
  })
})

describe('latestEntryDate', () => {
  it("is today, or the entry's own later date", () => {
    expect(latestEntryDate('2026-11-20', '2026-11-02')).toBe('2026-11-20')
    expect(latestEntryDate('2026-11-20', '2026-11-25')).toBe('2026-11-25')
    expect(latestEntryDate('2026-11-20', undefined)).toBe('2026-11-20')
  })
})

describe('the rest of the entry form', () => {
  it('offers today and yesterday', () => {
    expect(entryDateOptions('2026-12-01').map((o) => o.value)).toEqual([
      '2026-12-01',
      '2026-11-30',
    ])
  })

  it('always gives an entry a note', () => {
    expect(entryNote(' Milk ', 'Groceries', 'expense')).toBe('Milk')
    expect(entryNote(' ', 'Groceries', 'expense')).toBe('Groceries')
    expect(entryNote('', null, 'income')).toBe('Income')
    expect(entryNote('', null, 'expense')).toBe('Expense')
  })
})

describe('amounts', () => {
  it('keep only what can be in one as it is typed', () => {
    expect(cleanAmount('$1a2,5')).toBe('12.5')
    expect(cleanAmount('1.2.3')).toBe('1.23')
    expect(cleanAmount('7.')).toBe('7.')
  })

  it('become cents once above zero', () => {
    expect(typedCents('49.99')).toBe(4999)
    expect(typedCents('0')).toBeNull()
    expect(typedCents('')).toBeNull()
    expect(typedCents(undefined)).toBeNull()
  })

  it('are written with a true minus sign', () => {
    expect(money(-1250, 'USD')).toBe('−$12.50')
    expect(money(1250, 'USD', { signed: true })).toBe('+$12.50')
  })
})

describe('dates', () => {
  it('are short', () => {
    expect(shortDate('2026-12-01', 'en-US')).toBe('Dec 1')
    expect(
      shortPeriod({ start: '2026-12-01', end: '2027-01-01' }, 'en-US'),
    ).toBe('Dec 1 – Dec 31')
  })
})

describe('the Period', () => {
  it('is put in words', () => {
    expect(periodRun(1)).toBe('From the 1st to the last day of each month')
    expect(periodRun(5)).toBe('From the 5th to the 4th of the next month')
  })

  it('counts down to its last day', () => {
    expect(daysLeftLabel('2026-12-25', 1)).toBe('6 days left')
    expect(daysLeftLabel('2026-12-30', 1)).toBe('1 day left')
    expect(daysLeftLabel('2026-12-31', 1)).toBe('last day')
  })
})

describe('spendingChange', () => {
  const delta = (currentCents: number, deltaPercent: number | null) =>
    ({ currentCents, deltaPercent }) as Delta

  it('is bad when up and good when down', () => {
    expect(spendingChange(delta(1, 0.123))).toEqual({
      text: '▲ 12%',
      tone: 'expense',
      compared: true,
    })
    expect(spendingChange(delta(1, -0.5), 'total')).toMatchObject({
      text: '↘\uFE0E 50%',
      tone: 'income',
    })
    expect(spendingChange(delta(1, 0.004))).toMatchObject({
      text: '0%',
      tone: 'muted-foreground',
    })
  })

  it('has nothing to compare with the first time', () => {
    expect(spendingChange(delta(100, null)).text).toBe('New')
    expect(spendingChange(delta(0, null)).text).toBe('—')
    expect(spendingChange(undefined).compared).toBe(false)
  })
})

describe('initialsOf', () => {
  it('takes up to two', () => {
    expect(initialsOf('alex b rivera')).toBe('AB')
    expect(initialsOf('Sam')).toBe('S')
    expect(initialsOf('  ')).toBe('?')
    expect(initialsOf(null)).toBe('?')
  })
})

describe('matchTimeZones', () => {
  const zones = ['America/New_York', 'Pacific/Auckland', 'Asia/Kathmandu']

  it('offers nothing until something is typed', () => {
    expect(matchTimeZones(zones, ' ')).toEqual([])
  })

  it('matches every word, ignoring case and underscores', () => {
    expect(matchTimeZones(zones, 'new york')).toEqual(['America/New_York'])
    expect(matchTimeZones(zones, 'asia kath')).toEqual(['Asia/Kathmandu'])
    expect(matchTimeZones(zones, 'paris')).toEqual([])
  })

  it('stops at the limit', () => {
    expect(matchTimeZones(zones, 'a', 2)).toHaveLength(2)
  })
})

describe('time zones', () => {
  it("suggests the phone's and the chosen one first, once each", () => {
    const zones = suggestedZones('Europe/London', 'Pacific/Auckland')
    expect(zones.slice(0, 2)).toEqual(['Pacific/Auckland', 'Europe/London'])
    expect(new Set(zones).size).toBe(zones.length)
  })

  it('names the city and the offset', () => {
    const now = new Date('2026-12-25T12:00:30Z')
    expect(zoneCity('America/New_York')).toBe('New York')
    expect(zoneOffset('Asia/Kathmandu', now)).toBe('UTC+5:45')
    expect(zoneOffset('America/New_York', now)).toBe('UTC−5')
    expect(zoneOffset('UTC', now)).toBe('UTC+0')
  })
})
