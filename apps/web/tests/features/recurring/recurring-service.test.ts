import { describe, expect, it, vi } from 'vitest'
import { RecurringService } from '#/features/recurring/recurring-service.ts'
import type { RecurringInput } from '#/features/recurring/schema.ts'
import type {
  RecurringOccurrence,
  RecurringTransaction,
  RecurringTransactionCreate,
  RecurringTransactionUpdate,
} from '@budget/domain/types/recurring.type'
import type { IRecurringTransactionRepository } from '@budget/api/recurring/IRecurringTransactionRepository'

const scope = { householdId: 'house-1', profileId: 'profile-1' }

function makeFakeRepo(
  overrides: Partial<IRecurringTransactionRepository> = {},
) {
  return {
    listAll: vi.fn(
      async (_householdId: string) => [] as RecurringTransaction[],
    ),
    create: vi.fn(
      async (
        input: RecurringTransactionCreate,
      ): Promise<RecurringTransaction> => ({
        id: 're-1',
        createdBy: 'profile-1',
        active: true,
        createdAt: '2026-06-22T00:00:00.000Z',
        deactivatedAt: null,
        ...input,
      }),
    ),
    update: vi.fn(
      async (
        id: string,
        input: RecurringTransactionUpdate,
      ): Promise<RecurringTransaction> => ({
        id,
        householdId: 'house-1',
        createdBy: 'profile-1',
        active: true,
        createdAt: '2026-06-22T00:00:00.000Z',
        deactivatedAt: null,
        ...input,
      }),
    ),
    deactivate: vi.fn(
      async (id: string): Promise<RecurringTransaction> => ({
        id,
        householdId: 'house-1',
        createdBy: 'profile-1',
        categoryId: 'cat-1',
        name: 'Rent',
        amountCents: 120000,
        kind: 'expense',
        frequency: 'monthly',
        monthlyRule: { type: 'day-of-month', day: 1 },
        firstDueDate: '2026-06-01',
        active: false,
        createdAt: '2026-06-22T00:00:00.000Z',
        deactivatedAt: '2026-06-22T00:00:00.000Z',
      }),
    ),
    delete: vi.fn(async (_id: string) => {}),
    hasConfirmedHistory: vi.fn(async (_id: string) => false),
    undoOccurrence: vi.fn(
      async (occurrenceId: string): Promise<RecurringOccurrence> => ({
        id: occurrenceId,
        recurringTransactionId: 're-9',
        occurrenceDate: '2026-06-05',
        status: 'skipped',
        transactionId: null,
        createdAt: '2026-06-22T00:00:00.000Z',
      }),
    ),
    skipUpcoming: vi.fn(
      async (
        recurringTransactionId: string,
        occurrenceDate: string,
      ): Promise<RecurringOccurrence> => ({
        id: 'occ-2',
        recurringTransactionId,
        occurrenceDate,
        status: 'skipped',
        transactionId: null,
        createdAt: '2026-06-22T00:00:00.000Z',
      }),
    ),
    listRecentlyConfirmed: vi.fn(async () => []),
    ...overrides,
  } satisfies IRecurringTransactionRepository
}

function makeService(repo: ReturnType<typeof makeFakeRepo>) {
  return new RecurringService(repo)
}

function validInput(overrides: Partial<RecurringInput> = {}): RecurringInput {
  return {
    name: 'Rent',
    categoryId: 'cat-1',
    amount: 1200,
    kind: 'expense',
    frequency: 'monthly',
    monthlyRuleType: 'day-of-month',
    firstDueDate: '2026-06-01',
    ...overrides,
  }
}

describe('RecurringService', () => {
  describe('create', () => {
    it('persists a validated template in the Household with the amount in cents', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await service.create(scope, validInput({ amount: 1200 }))

      expect(repo.create).toHaveBeenCalledWith({
        householdId: 'house-1',
        categoryId: 'cat-1',
        name: 'Rent',
        amountCents: 120000,
        kind: 'expense',
        frequency: 'monthly',
        monthlyRule: { type: 'day-of-month', day: 1 },
        firstDueDate: '2026-06-01',
      })
    })

    it('rejects a zero or negative amount', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await expect(
        service.create(scope, validInput({ amount: 0 })),
      ).rejects.toThrow(/greater than 0/)
      expect(repo.create).not.toHaveBeenCalled()
    })

    it('requires a category regardless of kind', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await expect(
        service.create(scope, validInput({ categoryId: '', kind: 'income' })),
      ).rejects.toThrow(/category/i)
      expect(repo.create).not.toHaveBeenCalled()
    })

    it('rejects a monthly First Due Date after the 28th', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await expect(
        service.create(
          scope,
          validInput({ frequency: 'monthly', firstDueDate: '2026-06-29' }),
        ),
      ).rejects.toThrow()
      expect(repo.create).not.toHaveBeenCalled()
    })

    it('accepts weekly and fortnightly First Due Dates', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await service.create(
        scope,
        validInput({ frequency: 'weekly', firstDueDate: '2026-06-02' }),
      )
      await service.create(
        scope,
        validInput({ frequency: 'fortnightly', firstDueDate: '2026-06-03' }),
      )

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          frequency: 'weekly',
          firstDueDate: '2026-06-02',
        }),
      )
      expect(repo.create).toHaveBeenLastCalledWith(
        expect.objectContaining({
          frequency: 'fortnightly',
          firstDueDate: '2026-06-03',
        }),
      )
    })

    it('derives firstDueDate from an nth-weekday rule rather than trusting client input', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      // 2nd Tuesday of June 2026 is the 9th; "today" is before it.
      await service.create(
        scope,
        validInput({
          frequency: 'monthly',
          monthlyRuleType: 'nth-weekday',
          monthlyWeekday: 2,
          monthlyNth: 2,
          firstDueDate: undefined,
        }),
        '2026-06-01',
      )

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          monthlyRule: { type: 'nth-weekday', weekday: 2, nth: 2 },
          firstDueDate: '2026-06-09',
        }),
      )
    })

    it('rolls an nth-weekday firstDueDate to next month when this month already passed', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      // 2nd Tuesday of June 2026 (the 9th) has already passed by the 20th.
      await service.create(
        scope,
        validInput({
          frequency: 'monthly',
          monthlyRuleType: 'nth-weekday',
          monthlyWeekday: 2,
          monthlyNth: 2,
          firstDueDate: undefined,
        }),
        '2026-06-20',
      )

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({ firstDueDate: '2026-07-14' }),
      )
    })
  })

  describe('update', () => {
    it('re-validates and writes the editable fields in cents', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await service.update('re-1', validInput({ amount: 1500 }))

      expect(repo.update).toHaveBeenCalledWith('re-1', {
        categoryId: 'cat-1',
        name: 'Rent',
        amountCents: 150000,
        kind: 'expense',
        frequency: 'monthly',
        monthlyRule: { type: 'day-of-month', day: 1 },
        firstDueDate: '2026-06-01',
      })
    })
  })

  describe('deactivate', () => {
    it('delegates to the repository (history retained, not deleted)', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      const result = await service.deactivate('re-1')

      expect(repo.deactivate).toHaveBeenCalledWith('re-1')
      expect(repo.delete).not.toHaveBeenCalled()
      expect(result.active).toBe(false)
      expect(result.deactivatedAt).not.toBeNull()
    })
  })

  describe('delete', () => {
    it('delegates a hard delete to the repository, which always severs linked transactions', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await service.delete('re-1')

      expect(repo.delete).toHaveBeenCalledWith('re-1')
    })
  })

  describe('hasConfirmedHistory', () => {
    it('delegates to the repository (confirm-dialog copy only, not a delete gate)', async () => {
      const repo = makeFakeRepo({
        hasConfirmedHistory: vi.fn(async () => true),
      })
      const service = makeService(repo)

      await expect(service.hasConfirmedHistory('re-1')).resolves.toBe(true)
    })
  })

  describe('list', () => {
    it('listAll delegates to the repository', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await service.listAll('house-1')

      expect(repo.listAll).toHaveBeenCalledWith('house-1')
    })
  })

  describe('listRecentlyPosted', () => {
    it('delegates to the repository', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await service.listRecentlyPosted('house-1', '2026-06-01')

      expect(repo.listRecentlyConfirmed).toHaveBeenCalledWith(
        'house-1',
        '2026-06-01',
      )
    })
  })

  describe('skipUpcoming', () => {
    it('records a skipped occurrence ahead of time', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)

      await service.skipUpcoming('re-9', '2026-07-05')

      expect(repo.skipUpcoming).toHaveBeenCalledWith('re-9', '2026-07-05')
      expect(repo.undoOccurrence).not.toHaveBeenCalled()
    })
  })

  describe('undo', () => {
    it('undoes a posted occurrence in one backend call, by occurrence id', async () => {
      const repo = makeFakeRepo()
      const service = makeService(repo)
      const occurrence: RecurringOccurrence = {
        id: 'occ-1',
        recurringTransactionId: 're-9',
        occurrenceDate: '2026-06-05',
        status: 'confirmed',
        transactionId: 'tx-1',
        createdAt: '2026-06-05T00:00:00.000Z',
      }

      await service.undo(occurrence)

      expect(repo.undoOccurrence).toHaveBeenCalledWith('occ-1')
      expect(repo.skipUpcoming).not.toHaveBeenCalled()
    })
  })
})
