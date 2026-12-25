import { describe, expect, it } from 'vitest'
import type { Transaction } from '@budget/domain/types/transaction.type'
import {
  entryFormValues,
  latestEntryDate,
} from '@/shared/utils/entry-form.util'
import { currentPeriodLabel } from '@/shared/utils/period-label.util'
import { matchTimeZones } from '@/shared/utils/time-zone-search.util'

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

describe('currentPeriodLabel', () => {
  it('names both ends of the Period, the last day included', () => {
    const label = currentPeriodLabel('2026-11-20', '5')
    expect(label).toMatch(/5/)
    expect(label).toMatch(/4/)
    expect(label).toContain('Dec')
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
