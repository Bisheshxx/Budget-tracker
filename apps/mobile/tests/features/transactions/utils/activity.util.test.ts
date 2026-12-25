import { describe, expect, it } from 'vitest'
import type { Category } from '@budget/domain/types/category.type'
import type { PeriodReport } from '@budget/domain/types/report.type'
import type { Transaction } from '@budget/domain/types/transaction.type'
import {
  allTime,
  emptyMessage,
  entryFacts,
  entryPermissions,
  restoreInput,
  rowDisplay,
  toDays,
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

describe('toDays', () => {
  it('makes one labelled group per day with its net', () => {
    const days = toDays(
      [
        tx({ id: 'a', type: 'income', amountCents: 3000 }),
        tx({ id: 'b' }),
        tx({ id: 'c', transactionDate: '2026-12-24' }),
      ],
      '2026-12-25',
    )
    expect(
      days.map((d) => [d.title, d.netCents, d.transactions.length]),
    ).toEqual([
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
  const delta = { categoryId: 'a', currentCents: 600 }
  const report = {
    currentByCategory: [
      { categoryId: 'a', amountCents: 600 },
      { categoryId: 'b', amountCents: 300 },
      { categoryId: null, amountCents: 100 },
    ],
    comparison: { byCategory: [delta] },
  } as unknown as PeriodReport

  it('gives the first few with their change since last Period', () => {
    expect(topSpending(report, 2)).toEqual([
      { categoryId: 'a', amountCents: 600, delta },
      { categoryId: 'b', amountCents: 300, delta: undefined },
    ])
  })

  it('is empty until the report loads', () => {
    expect(topSpending(null, 3)).toEqual([])
  })
})

describe('an open entry', () => {
  const others = { canEdit: false, canUndo: true }

  it('lists its facts', () => {
    const facts = entryFacts({
      transaction: tx(),
      category: groceries,
      household: 'Flat',
      author: null,
      today: '2026-12-25',
    })
    expect(facts.map((fact) => fact.value)).toEqual([
      'Groceries',
      'Today',
      'Flat',
      'You',
    ])
  })

  it("lets its author do everything, and others what they're allowed", () => {
    expect(entryPermissions(tx(), 'p1', others)).toEqual({
      own: true,
      canEdit: true,
      canDelete: true,
    })
    expect(entryPermissions(tx(), 'p2', others)).toEqual({
      own: false,
      canEdit: false,
      canDelete: true,
    })
    expect(entryPermissions(tx({ createdBy: null }), null, others).own).toBe(
      false,
    )
  })

  it('can be added again as it was', () => {
    expect(restoreInput(tx({ note: 'Milk' }), groceries)).toEqual({
      amount: 12.5,
      type: 'expense',
      categoryId: 'c1',
      transactionDate: '2026-12-25',
      note: 'Milk',
    })
    expect(restoreInput(tx({ categoryId: null }), null)).toMatchObject({
      categoryId: undefined,
      note: 'Expense',
    })
  })
})

describe('allTime', () => {
  it('reaches past today', () => {
    const { from, to } = allTime('2026-12-25')
    expect(from < '2001').toBe(true)
    expect(to > '2027-12-25').toBe(true)
  })
})

describe('emptyMessage', () => {
  it('says loading, failed, or empty', () => {
    expect(emptyMessage({ loading: true, isError: false })).toBe('Loading…')
    expect(emptyMessage({ loading: false, isError: true })).toMatch(
      /Couldn't load/,
    )
    expect(emptyMessage({ loading: false, isError: false })).toBe(
      'Nothing here yet.',
    )
  })

  it('blames the filter when there is one', () => {
    expect(
      emptyMessage({
        loading: false,
        isError: false,
        filters: { search: 'rent' },
      }),
    ).toBe('Nothing matches.')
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
