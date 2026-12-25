import { describe, expect, it } from 'vitest'
import type { Category } from '@budget/domain/types/category.type'
import type { Transaction } from '@budget/domain/types/transaction.type'
import {
  emptyMessage,
  listFooter,
  periodTotals,
  rowDisplay,
  toDaySections,
  toFilters,
  topSpending,
} from '@/features/transactions/utils/activity.util'

function tx(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 't1',
    householdId: 'h1',
    categoryId: 'c1',
    type: 'expense',
    amountCents: 1250,
    note: null,
    transactionDate: '2026-12-25',
    createdAt: '2026-12-25T10:00:00Z',
    createdBy: 'p1',
    updatedBy: null,
    updatedAt: null,
    version: 1,
    recurringTransactionId: null,
    recurringOwnerId: null,
    ...overrides,
  }
}

const groceries = { name: 'Groceries' } as Category

describe('periodTotals', () => {
  it('is zero until the summary loads', () => {
    expect(periodTotals(null)).toEqual({
      netCents: 0,
      incomeCents: 0,
      expensesCents: 0,
    })
  })

  it('reads the summary', () => {
    expect(
      periodTotals({
        netCents: 500,
        incomeCents: 2000,
        expensesCents: 1500,
        byCategory: [],
      }),
    ).toEqual({ netCents: 500, incomeCents: 2000, expensesCents: 1500 })
  })
})

describe('toDaySections', () => {
  it('makes one labelled section per day with its net', () => {
    const sections = toDaySections(
      [
        tx({ id: 'a', type: 'income', amountCents: 3000 }),
        tx({ id: 'b' }),
        tx({ id: 'c', transactionDate: '2026-12-24' }),
      ],
      '2026-12-25',
    )
    expect(sections.map((s) => [s.title, s.netCents, s.data.length])).toEqual([
      ['Today', 1750, 2],
      ['Yesterday', -1250, 1],
    ])
  })
})

describe('rowDisplay', () => {
  it('titles a noted expense by its note, category below, negative', () => {
    expect(rowDisplay(tx({ note: 'Milk' }), groceries)).toEqual({
      title: 'Milk',
      subtitle: 'Groceries',
      cents: -1250,
      tone: 'neutral',
      signed: false,
    })
  })

  it('titles an un-noted income by category, signed and green', () => {
    expect(rowDisplay(tx({ type: 'income' }), null)).toMatchObject({
      title: 'Uncategorized',
      subtitle: null,
      cents: 1250,
      tone: 'income',
      signed: true,
    })
  })
})

describe('entry origin', () => {
  it('names the author in a group, and marks what the server posted', () => {
    expect(rowDisplay(tx({ note: 'Milk' }), groceries, 'Sam').subtitle).toBe(
      'Groceries · Sam',
    )
    expect(rowDisplay(tx({ createdBy: null }), groceries).subtitle).toBe(
      'Recurring',
    )
  })
})

describe('topSpending', () => {
  const byCategory = [
    { categoryId: 'a', amountCents: 600 },
    { categoryId: 'b', amountCents: 300 },
    { categoryId: null, amountCents: 100 },
  ]

  it('gives the first few with their share of all spending', () => {
    const summary = {
      incomeCents: 0,
      expensesCents: 1000,
      netCents: -1000,
      byCategory,
    }
    expect(topSpending(summary, 2).map((s) => [s.categoryId, s.share])).toEqual(
      [
        ['a', 0.6],
        ['b', 0.3],
      ],
    )
  })

  it('is empty before anything is spent', () => {
    expect(topSpending(null, 3)).toEqual([])
  })
})

describe('emptyMessage', () => {
  it('says loading, failed, or empty', () => {
    expect(emptyMessage({ loading: true, isError: false })).toBe('Loading…')
    expect(emptyMessage({ loading: false, isError: true })).toMatch(
      /Couldn't load/,
    )
    expect(emptyMessage({ loading: false, isError: false })).toBe(
      'Nothing yet this period.',
    )
  })

  it('names the filter that left nothing', () => {
    const empty = { loading: false, isError: false }
    expect(
      emptyMessage({ ...empty, filters: { type: 'income', search: 'rent' } }),
    ).toBe('Nothing matches “rent” this period.')
    expect(emptyMessage({ ...empty, filters: { type: 'income' } })).toBe(
      'No income this period.',
    )
    expect(emptyMessage({ ...empty, filters: { type: 'expense' } })).toBe(
      'No spending this period.',
    )
  })
})

describe('toFilters', () => {
  it('drops "All" and blank text', () => {
    expect(toFilters('all', '  ')).toEqual({})
  })

  it('keeps a type and trimmed text', () => {
    expect(toFilters('expense', ' coffee ')).toEqual({
      type: 'expense',
      search: 'coffee',
    })
  })
})

describe('listFooter', () => {
  it('shows loading while a page loads', () => {
    expect(
      listFooter({ count: 20, hasNextPage: true, isFetchingNextPage: true }),
    ).toBe('loading')
  })

  it('marks the end once there is no next page', () => {
    expect(
      listFooter({ count: 20, hasNextPage: false, isFetchingNextPage: false }),
    ).toBe('end')
  })

  it('shows nothing for an empty list or more to come', () => {
    expect(
      listFooter({ count: 0, hasNextPage: false, isFetchingNextPage: false }),
    ).toBeNull()
    expect(
      listFooter({ count: 20, hasNextPage: true, isFetchingNextPage: false }),
    ).toBeNull()
  })
})
