import { beforeEach, describe, expect, it } from 'vitest'
import { createTestApi } from '../helpers/api.ts'
import { ApiTransactionRepository } from '#/transactions/api-transactions-repository.ts'

const row = {
  id: 'tx-1',
  householdId: 'house-1',
  categoryId: 'cat-1',
  type: 'expense',
  amountCents: 1250,
  note: 'Lunch',
  transactionDate: '2026-12-05',
  createdAt: '2026-12-05T01:00:00Z',
  createdBy: 'profile-1',
  updatedBy: null,
  updatedAt: null,
  version: 1,
  recurringTransactionId: null,
  recurringOwnerId: null,
}

let api: ReturnType<typeof createTestApi>
let repo: ApiTransactionRepository

beforeEach(() => {
  api = createTestApi()
  api.signIn()
  repo = new ApiTransactionRepository(api.client)
})

describe('ApiTransactionRepository', () => {
  it('pages with a range and an opaque cursor', async () => {
    api.net.reply(200, { items: [row], nextCursor: null })

    await expect(
      repo.listPage('house-1', {
        from: '2026-12-01',
        to: '2027-01-01',
        limit: 50,
        cursor: 'cur-1',
      }),
    ).resolves.toEqual({ items: [row], nextCursor: null })
    expect(api.net.last.path).toBe('/v1/households/house-1/transactions')
    expect(api.net.last.query).toEqual({
      from: '2026-12-01',
      to: '2027-01-01',
      limit: '50',
      cursor: 'cur-1',
    })
  })

  it('filters by type and search text', async () => {
    api.net.reply(200, { items: [], nextCursor: null })

    await repo.listPage('house-1', {
      limit: 50,
      type: 'expense',
      search: 'coffee & cake',
    })
    expect(api.net.last.query).toEqual({
      limit: '50',
      type: 'expense',
      q: 'coffee & cake',
    })
  })

  it('leaves out filters that are not set', async () => {
    api.net.reply(200, { items: [], nextCursor: null })

    await repo.listPage('house-1', { limit: 50 })
    expect(api.net.last.query).toEqual({ limit: '50' })
  })

  it('lists a half-open range', async () => {
    api.net.reply(200, [{ ...row, amountCents: '1250', version: '3' }])

    const [tx] = await repo.listInRange('house-1', '2026-12-01', '2027-01-01')

    expect(tx).toMatchObject({ amountCents: 1250, version: 3 })
    expect(api.net.last.path).toBe('/v1/households/house-1/transactions/range')
    expect(api.net.last.query).toEqual({
      start: '2026-12-01',
      end: '2027-01-01',
    })
  })

  it('filters by a category, or by having none', async () => {
    const empty = { items: [], nextCursor: null }

    api.net.reply(200, empty)
    await repo.listPage('house-1', { limit: 50, categoryId: 'cat-1' })
    expect(api.net.last.query).toEqual({ limit: '50', categoryId: 'cat-1' })

    api.net.reply(200, empty)
    await repo.listPage('house-1', { limit: 50, categoryId: null })
    expect(api.net.last.query).toEqual({ limit: '50', uncategorized: 'true' })
  })

  it('creates without a household id in the body, with an idempotency key', async () => {
    api.net.reply(201, row)

    await repo.create({
      householdId: 'house-1',
      categoryId: 'cat-1',
      type: 'expense',
      amountCents: 1250,
      note: 'Lunch',
      transactionDate: '2026-12-05',
    })

    expect(api.net.last).toMatchObject({
      method: 'POST',
      path: '/v1/households/house-1/transactions',
      body: {
        categoryId: 'cat-1',
        type: 'expense',
        amountCents: 1250,
        note: 'Lunch',
        transactionDate: '2026-12-05',
      },
    })
    expect(api.net.last.headers.has('Idempotency-Key')).toBe(true)
  })

  it('updates with the version it was read at', async () => {
    api.net.reply(200, { ...row, version: 2 })
    const input = {
      categoryId: 'cat-1',
      type: 'expense' as const,
      amountCents: 1300,
      note: null,
      transactionDate: '2026-12-05',
      version: 1,
    }

    await expect(repo.update('tx-1', input)).resolves.toMatchObject({
      version: 2,
    })
    expect(api.net.last).toMatchObject({
      method: 'PUT',
      path: '/v1/transactions/tx-1',
      body: input,
    })
  })

  it('reports a stale version as `conflict`', async () => {
    api.net.fail(409, 'transaction.stale-version', 'Someone else changed this.')

    await expect(
      repo.update('tx-1', {
        categoryId: null,
        type: 'income',
        amountCents: 1,
        note: null,
        transactionDate: '2026-12-05',
        version: 1,
      }),
    ).rejects.toMatchObject({
      code: 'conflict',
      reason: 'transaction.stale-version',
    })
  })

  it('deletes by id', async () => {
    api.net.reply(204)

    await repo.delete('tx-1')
    expect(api.net.last).toMatchObject({
      method: 'DELETE',
      path: '/v1/transactions/tx-1',
    })
  })
})
