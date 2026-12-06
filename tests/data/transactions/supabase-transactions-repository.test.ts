import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeSupabase, postgrestError } from '../../helpers/fake-supabase.ts'

vi.mock('#/lib/supabase.ts', async () => ({
  supabase: (await import('../../helpers/fake-supabase.ts')).fakeSupabase
    .client,
}))

// The signed-in user, as the Supabase adapters look it up (ADR 0013 shim).
vi.mock('#/data/supabase-session.ts', () => ({
  currentAuthUserId: async () => 'auth-1',
  currentProfileId: async () => 'profile-1',
}))

const { SupabaseTransactionRepository } =
  await import('#/data/transactions/supabase-transactions-repository.ts')
const { encodeCursor } = await import('#/data/supabase-cursor.ts')

const CURSOR_ID = '0190a1b2-0000-7000-8000-000000000001'

const row = {
  id: 'tx-1',
  household_id: 'house-1',
  user_id: 'profile-1',
  category_id: 'cat-1',
  type: 'expense',
  amount_cents: 1250,
  note: 'Lunch',
  transaction_date: '2026-06-10',
  created_at: '2026-06-10T01:00:00.000Z',
  created_by: 'profile-1',
  updated_by: null,
  updated_at: null,
  version: 1,
  recurring_transaction_id: null,
  recurring_transactions: null,
}

const transaction = {
  id: 'tx-1',
  householdId: 'house-1',
  categoryId: 'cat-1',
  type: 'expense',
  amountCents: 1250,
  note: 'Lunch',
  transactionDate: '2026-06-10',
  createdAt: '2026-06-10T01:00:00.000Z',
  createdBy: 'profile-1',
  updatedBy: null,
  updatedAt: null,
  version: 1,
  recurringTransactionId: null,
  recurringOwnerId: null,
}

const createInput = {
  householdId: 'house-1',
  categoryId: 'cat-1',
  type: 'expense' as const,
  amountCents: 1250,
  note: 'Lunch',
  transactionDate: '2026-06-10',
}

beforeEach(() => fakeSupabase.reset())

describe('SupabaseTransactionRepository', () => {
  describe('listPage', () => {
    it('reads who owns the recurring item behind an auto-posted row', async () => {
      fakeSupabase.enqueue({
        data: [
          {
            ...row,
            created_by: null,
            recurring_transaction_id: 're-1',
            recurring_transactions: { user_id: 'profile-2' },
          },
        ],
      })

      const result = await new SupabaseTransactionRepository().listPage(
        'house-1',
        { limit: 25 },
      )

      expect(result).toEqual({
        items: [
          {
            ...transaction,
            createdBy: null,
            recurringTransactionId: 're-1',
            recurringOwnerId: 'profile-2',
          },
        ],
        nextCursor: null,
      })
      expect(fakeSupabase.argsOf(0, 'select')).toEqual([
        ['*, recurring_transactions(user_id)'],
      ])
    })

    it('scopes to the Household, orders newest-first and applies the window', async () => {
      fakeSupabase.enqueue({ data: [row] })

      const result = await new SupabaseTransactionRepository().listPage(
        'house-1',
        { from: '2026-06-01', to: '2026-07-01', limit: 25 },
      )

      // A short page is the last one.
      expect(result).toEqual({ items: [transaction], nextCursor: null })
      expect(fakeSupabase.queries[0].table).toBe('transactions')
      expect(fakeSupabase.argsOf(0, 'eq')).toEqual([
        ['household_id', 'house-1'],
      ])
      expect(fakeSupabase.argsOf(0, 'order')).toEqual([
        ['transaction_date', { ascending: false }],
        ['id', { ascending: false }],
      ])
      expect(fakeSupabase.argsOf(0, 'limit')).toEqual([[25]])
      expect(fakeSupabase.argsOf(0, 'gte')).toEqual([
        ['transaction_date', '2026-06-01'],
      ])
      expect(fakeSupabase.argsOf(0, 'lt')).toEqual([
        ['transaction_date', '2026-07-01'],
      ])
      expect(fakeSupabase.argsOf(0, 'or')).toEqual([])
    })

    it('hands out the last row of a full page as an opaque next cursor', async () => {
      fakeSupabase.enqueue({ data: [{ ...row, id: CURSOR_ID }] })

      const result = await new SupabaseTransactionRepository().listPage(
        'house-1',
        { limit: 1 },
      )

      expect(result.nextCursor).toBe(
        encodeCursor({ transactionDate: '2026-06-10', id: CURSOR_ID }),
      )
    })

    it('rejects a cursor it did not issue as invalid, before querying', async () => {
      await expect(
        new SupabaseTransactionRepository().listPage('house-1', {
          limit: 25,
          cursor: encodeCursor({ transactionDate: 'x),id.gt.0', id: 'nope' }),
        }),
      ).rejects.toMatchObject({ name: 'DataError', code: 'invalid' })
    })

    it('resumes strictly after the cursor row', async () => {
      await new SupabaseTransactionRepository().listPage('house-1', {
        limit: 25,
        cursor: encodeCursor({ transactionDate: '2026-06-10', id: CURSOR_ID }),
      })

      expect(fakeSupabase.argsOf(0, 'or')).toEqual([
        [
          `transaction_date.lt.2026-06-10,and(transaction_date.eq.2026-06-10,id.lt.${CURSOR_ID})`,
        ],
      ])
      // No window given → no date bounds.
      expect(fakeSupabase.argsOf(0, 'gte')).toEqual([])
      expect(fakeSupabase.argsOf(0, 'lt')).toEqual([])
    })
  })

  it('lists a half-open date range for the Household, oldest first', async () => {
    fakeSupabase.enqueue({ data: [row] })

    const result = await new SupabaseTransactionRepository().listInRange(
      'house-1',
      '2026-06-01',
      '2026-07-01',
    )

    expect(result).toEqual([transaction])
    expect(fakeSupabase.argsOf(0, 'eq')).toEqual([['household_id', 'house-1']])
    expect(fakeSupabase.argsOf(0, 'gte')).toEqual([
      ['transaction_date', '2026-06-01'],
    ])
    expect(fakeSupabase.argsOf(0, 'lt')).toEqual([
      ['transaction_date', '2026-07-01'],
    ])
  })

  it('inserts in column names, filed under the signed-in profile', async () => {
    fakeSupabase.enqueue({ data: row })

    const result = await new SupabaseTransactionRepository().create(createInput)

    expect(result).toEqual(transaction)
    expect(fakeSupabase.argsOf(0, 'insert')).toEqual([
      [
        {
          household_id: 'house-1',
          user_id: 'profile-1',
          category_id: 'cat-1',
          type: 'expense',
          amount_cents: 1250,
          note: 'Lunch',
          transaction_date: '2026-06-10',
        },
      ],
    ])
  })

  it('updates the editable columns of one transaction', async () => {
    fakeSupabase.enqueue({ data: row })

    await new SupabaseTransactionRepository().update('tx-1', {
      categoryId: null,
      type: 'income',
      amountCents: 500,
      note: 'Refund',
      transactionDate: '2026-06-11',
      version: 4,
    })

    expect(fakeSupabase.argsOf(0, 'update')).toEqual([
      [
        {
          category_id: null,
          type: 'income',
          amount_cents: 500,
          note: 'Refund',
          transaction_date: '2026-06-11',
        },
      ],
    ])
    expect(fakeSupabase.argsOf(0, 'eq')).toEqual([['id', 'tx-1']])
  })

  it('deletes by id', async () => {
    await new SupabaseTransactionRepository().delete('tx-1')

    expect(fakeSupabase.argsOf(0, 'eq')).toEqual([['id', 'tx-1']])
    expect(fakeSupabase.queries[0].ops[0][0]).toBe('delete')
  })

  it('translates a Supabase failure into a DataError', async () => {
    fakeSupabase.enqueue({ error: postgrestError('42501', 'rls says no') })

    await expect(
      new SupabaseTransactionRepository().delete('tx-1'),
    ).rejects.toMatchObject({
      name: 'DataError',
      code: 'forbidden',
      message: 'rls says no',
    })
  })
})
