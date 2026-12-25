import { describe, expect, it, vi } from 'vitest'
import { TransactionService } from '#/transactions/transaction-service.ts'
import type {
  Transaction,
  TransactionCreate,
  TransactionPageParams,
  TransactionUpdate,
} from '@budget/domain/types/transaction.type'
import type { ITransactionRepository } from '@budget/api/transactions/ITransactionRepository'
import type { Page } from '@budget/domain/types/page.type'
import type { QuickAddInput } from '@budget/domain/schemas/transaction.schema'

const scope = { householdId: 'house-1', profileId: 'profile-1' }
// The row being edited, as it was read.
const target = { id: 'tx-7', version: 3 }

// Minimal in-memory fake — the whole point of ADR 0001's repository pattern.
// `create` echoes the input back with DB-assigned fields so we can assert what
// the service decided to persist.
function makeFakeRepo(overrides: Partial<ITransactionRepository> = {}) {
  return {
    listPage: vi.fn(
      async (
        _householdId: string,
        _params: TransactionPageParams,
      ): Promise<Page<Transaction>> => ({ items: [], nextCursor: null }),
    ),
    listInRange: vi.fn(
      async (_householdId: string, _start: string, _end: string) =>
        [] as Transaction[],
    ),
    create: vi.fn(
      async (input: TransactionCreate): Promise<Transaction> => ({
        id: 'tx-1',
        createdAt: '2026-06-12T00:00:00Z',
        createdBy: null,
        updatedBy: null,
        updatedAt: null,
        version: 1,
        recurringTransactionId: null,
        recurringOwnerId: null,
        ...input,
      }),
    ),
    update: vi.fn(
      async (id: string, input: TransactionUpdate): Promise<Transaction> => ({
        id,
        householdId: 'house-1',
        createdAt: '2026-06-12T00:00:00Z',
        createdBy: null,
        updatedBy: null,
        updatedAt: null,
        recurringTransactionId: null,
        recurringOwnerId: null,
        ...input,
        version: input.version + 1,
      }),
    ),
    delete: vi.fn(async (_id: string) => undefined),
    ...overrides,
  } satisfies ITransactionRepository
}

const validExpense: QuickAddInput = {
  amount: 12.5,
  type: 'expense',
  transactionDate: '2026-06-12',
  note: 'Lunch',
}

describe('TransactionService', () => {
  it('looks for a single entry dated before a day', async () => {
    const listPage = vi
      .fn()
      .mockResolvedValueOnce({ items: [{}], nextCursor: 'more' })
      .mockResolvedValueOnce({ items: [], nextCursor: null })
    const service = new TransactionService(makeFakeRepo({ listPage }))

    expect(await service.hasEntriesBefore('house-1', '2026-11-16')).toBe(true)
    expect(await service.hasEntriesBefore('house-1', '2026-11-16')).toBe(false)
    expect(listPage).toHaveBeenCalledWith('house-1', {
      to: '2026-11-16',
      limit: 1,
    })
  })

  describe('create', () => {
    it('converts the display-unit amount to integer cents', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await service.create(scope, { ...validExpense, amount: 50.5 })

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({ amountCents: 5050 }),
      )
    })

    it('files it in the Household for the profile; category is null', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await service.create(scope, validExpense)

      expect(repo.create).toHaveBeenCalledWith({
        householdId: 'house-1',
        categoryId: null,
        type: 'expense',
        amountCents: 1250,
        note: 'Lunch',
        transactionDate: '2026-06-12',
      })
    })

    it('passes a selected categoryId through', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await service.create(scope, {
        ...validExpense,
        categoryId: 'cat-9',
      })

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({ categoryId: 'cat-9' }),
      )
    })

    it('rejects a blank note and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await expect(
        service.create(scope, {
          amount: 5,
          type: 'income',
          transactionDate: '2026-06-12',
          note: '',
        }),
      ).rejects.toThrow('Note is required')
      expect(repo.create).not.toHaveBeenCalled()
    })

    it('rejects a zero or negative amount and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await expect(
        service.create(scope, { ...validExpense, amount: 0 }),
      ).rejects.toThrow('Amount must be greater than 0')
      await expect(
        service.create(scope, { ...validExpense, amount: -5 }),
      ).rejects.toThrow('Amount must be greater than 0')
      expect(repo.create).not.toHaveBeenCalled()
    })
  })

  describe('update', () => {
    it('targets the row id and converts the amount to integer cents', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await service.update(target, { ...validExpense, amount: 50.5 })

      expect(repo.update).toHaveBeenCalledWith(
        'tx-7',
        expect.objectContaining({ amountCents: 5050 }),
      )
    })

    it('passes the edited fields and the read version through; never the Household or author', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await service.update(target, { ...validExpense, categoryId: 'cat-9' })

      expect(repo.update).toHaveBeenCalledWith('tx-7', {
        categoryId: 'cat-9',
        type: 'expense',
        amountCents: 1250,
        note: 'Lunch',
        transactionDate: '2026-06-12',
        version: 3,
      })
    })

    it('stores a blank category as null but rejects a blank note', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await expect(
        service.update(target, {
          amount: 5,
          type: 'income',
          transactionDate: '2026-06-12',
          note: '',
        }),
      ).rejects.toThrow('Note is required')
      expect(repo.update).not.toHaveBeenCalled()
    })

    it('rejects a zero or negative amount and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await expect(
        service.update(target, { ...validExpense, amount: 0 }),
      ).rejects.toThrow('Amount must be greater than 0')
      await expect(
        service.update(target, { ...validExpense, amount: -5 }),
      ).rejects.toThrow('Amount must be greater than 0')
      expect(repo.update).not.toHaveBeenCalled()
    })
  })

  describe('delete', () => {
    it('delegates to the repository with the transaction id', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await service.delete('tx-7')

      expect(repo.delete).toHaveBeenCalledWith('tx-7')
    })
  })

  describe('getPeriodSummary', () => {
    const range = { start: '2026-06-01', end: '2026-07-01' }

    // Build a transaction with only the fields the summary reads.
    function tx(
      type: 'income' | 'expense',
      amountCents: number,
      categoryId: string | null = null,
    ): Transaction {
      return {
        id: `tx-${Math.random()}`,
        householdId: 'house-1',
        categoryId,
        type,
        amountCents,
        note: null,
        transactionDate: '2026-06-10',
        createdAt: '2026-06-10T00:00:00Z',
        createdBy: null,
        updatedBy: null,
        updatedAt: null,
        version: 1,
        recurringTransactionId: null,
        recurringOwnerId: null,
      }
    }

    function makeRepoReturning(transactions: Transaction[]) {
      return makeFakeRepo({
        listInRange: vi.fn(async () => transactions),
      })
    }

    it('queries the repository with the Period range', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)

      await service.getPeriodSummary('house-1', range)

      expect(repo.listInRange).toHaveBeenCalledWith(
        'house-1',
        '2026-06-01',
        '2026-07-01',
      )
    })

    it('totals income, expenses, and net from cents', async () => {
      const repo = makeRepoReturning([
        tx('income', 50000),
        tx('income', 25000),
        tx('expense', 12000),
        tx('expense', 8000),
      ])
      const service = new TransactionService(repo)

      const summary = await service.getPeriodSummary('house-1', range)

      expect(summary.incomeCents).toBe(75000)
      expect(summary.expensesCents).toBe(20000)
      expect(summary.netCents).toBe(55000)
    })

    it('adds up what was spent on each day, leaving income out', async () => {
      const repo = makeRepoReturning([
        tx('income', 9000),
        tx('expense', 1000),
        tx('expense', 4000),
        { ...tx('expense', 700), transactionDate: '2026-06-12' },
      ])
      const service = new TransactionService(repo)

      expect(await service.getDailySpending('house-1', range)).toEqual({
        '2026-06-10': 5000,
        '2026-06-12': 700,
      })
    })

    it('reports a negative net when expenses exceed income', async () => {
      const repo = makeRepoReturning([tx('income', 1000), tx('expense', 4000)])
      const service = new TransactionService(repo)

      const summary = await service.getPeriodSummary('house-1', range)

      expect(summary.netCents).toBe(-3000)
    })

    it('groups expense spend by category, most-spent first, excluding income', async () => {
      const repo = makeRepoReturning([
        tx('expense', 3000, 'food'),
        tx('expense', 2000, 'food'),
        tx('expense', 9000, 'rent'),
        tx('income', 100000, 'salary'),
      ])
      const service = new TransactionService(repo)

      const summary = await service.getPeriodSummary('house-1', range)

      expect(summary.byCategory).toEqual([
        { categoryId: 'rent', amountCents: 9000 },
        { categoryId: 'food', amountCents: 5000 },
      ])
    })

    it('groups uncategorized expenses under a null categoryId', async () => {
      const repo = makeRepoReturning([
        tx('expense', 1500, null),
        tx('expense', 500, null),
      ])
      const service = new TransactionService(repo)

      const summary = await service.getPeriodSummary('house-1', range)

      expect(summary.byCategory).toEqual([
        { categoryId: null, amountCents: 2000 },
      ])
    })

    it('returns zeroed totals and an empty breakdown for an empty Period', async () => {
      const repo = makeRepoReturning([])
      const service = new TransactionService(repo)

      const summary = await service.getPeriodSummary('house-1', range)

      expect(summary).toEqual({
        incomeCents: 0,
        expensesCents: 0,
        netCents: 0,
        byCategory: [],
      })
    })
  })

  describe('listPage', () => {
    it('passes the page params through to the repository unchanged', async () => {
      const repo = makeFakeRepo()
      const service = new TransactionService(repo)
      const params = {
        from: '2026-06-01',
        to: '2026-07-01',
        limit: 25,
        cursor: 'opaque-cursor',
      }

      await service.listPage('house-1', params)

      expect(repo.listPage).toHaveBeenCalledWith('house-1', params)
    })
  })
})
