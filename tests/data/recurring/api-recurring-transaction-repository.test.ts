import { beforeEach, describe, expect, it } from 'vitest'
import { createTestApi } from '../../helpers/api.ts'
import { ApiRecurringTransactionRepository } from '#/data/recurring/api-recurring-transaction-repository.ts'

const templateRow = {
  id: 're-1',
  householdId: 'house-1',
  createdBy: 'profile-1',
  categoryId: 'cat-1',
  name: 'Rent',
  amountCents: 120000,
  kind: 'expense',
  frequency: 'monthly',
  monthlyRule: { type: 'day-of-month', day: 5 },
  firstDueDate: '2026-12-05',
  active: true,
  createdAt: '2026-12-01T00:00:00Z',
  deactivatedAt: null,
}

const occurrenceRow = {
  id: 'occ-1',
  recurringTransactionId: 're-1',
  occurrenceDate: '2026-12-05',
  status: 'skipped',
  transactionId: null,
  createdAt: '2026-12-05T00:00:00Z',
}

const input = {
  householdId: 'house-1',
  categoryId: 'cat-1',
  name: 'Gym',
  amountCents: 4500,
  kind: 'expense' as const,
  frequency: 'monthly' as const,
  monthlyRule: {
    type: 'nth-weekday' as const,
    weekday: 1 as const,
    nth: -1 as const,
  },
  firstDueDate: '2026-12-28',
}

let api: ReturnType<typeof createTestApi>
let repo: ApiRecurringTransactionRepository

beforeEach(() => {
  api = createTestApi()
  api.signIn()
  repo = new ApiRecurringTransactionRepository(api.client)
})

describe('ApiRecurringTransactionRepository', () => {
  it('lists every template of the household', async () => {
    api.net.reply(200, [templateRow])

    await expect(repo.listAll('house-1')).resolves.toEqual([templateRow])
    expect(api.net.last.path).toBe('/v1/households/house-1/recurring')
  })

  it('reads an nth-weekday rule, even without the `type` discriminator', async () => {
    api.net.reply(200, [
      { ...templateRow, monthlyRule: { weekday: '1', nth: '-1' } },
      { ...templateRow, frequency: 'weekly', monthlyRule: null },
    ])

    const [monthly, weekly] = await repo.listAll('house-1')

    expect(monthly.monthlyRule).toEqual({
      type: 'nth-weekday',
      weekday: 1,
      nth: -1,
    })
    expect(weekly.monthlyRule).toBeNull()
  })

  it('creates under the household, with an idempotency key', async () => {
    api.net.reply(201, templateRow)

    await repo.create(input)

    const { householdId: _, ...body } = input
    expect(api.net.last).toMatchObject({
      method: 'POST',
      path: '/v1/households/house-1/recurring',
      body,
    })
    expect(api.net.last.headers.has('Idempotency-Key')).toBe(true)
  })

  it('updates, deactivates and deletes by template id', async () => {
    api.net
      .reply(200, templateRow)
      .reply(200, { ...templateRow, active: false })
      .reply(204)
      .reply(200, { hasConfirmedHistory: true })

    const { householdId: _, ...update } = input
    await repo.update('re-1', update)
    await expect(repo.deactivate('re-1')).resolves.toMatchObject({
      active: false,
    })
    await repo.delete('re-1')
    await expect(repo.hasConfirmedHistory('re-1')).resolves.toBe(true)

    expect(api.net.requests.map((r) => [r.method, r.path])).toEqual([
      ['PUT', '/v1/recurring/re-1'],
      ['POST', '/v1/recurring/re-1/deactivate'],
      ['DELETE', '/v1/recurring/re-1'],
      ['GET', '/v1/recurring/re-1/confirmed-history'],
    ])
  })

  it('undoes a posted occurrence in one call', async () => {
    api.net.reply(200, occurrenceRow)

    await expect(repo.undoOccurrence('occ-1')).resolves.toEqual(occurrenceRow)
    expect(api.net.last).toMatchObject({
      method: 'POST',
      path: '/v1/recurring/occurrences/occ-1/undo',
    })
  })

  it('reports undo without the delete permission as `forbidden`', async () => {
    api.net.fail(403, 'transaction.delete-not-allowed')

    await expect(repo.undoOccurrence('occ-1')).rejects.toMatchObject({
      code: 'forbidden',
      reason: 'transaction.delete-not-allowed',
    })
  })

  it('skips an upcoming date', async () => {
    api.net.reply(200, occurrenceRow)

    await repo.skipUpcoming('re-1', '2026-12-05')
    expect(api.net.last).toMatchObject({
      method: 'POST',
      path: '/v1/recurring/re-1/occurrences/skip',
      body: { occurrenceDate: '2026-12-05' },
    })
  })

  it('lists recently posted entries with their template and transaction', async () => {
    const transaction = {
      id: 'tx-1',
      householdId: 'house-1',
      categoryId: 'cat-1',
      type: 'expense',
      amountCents: '120000',
      note: 'Rent',
      transactionDate: '2026-12-05',
      createdAt: '2026-12-05T00:00:00Z',
      createdBy: null,
      updatedBy: null,
      updatedAt: null,
      version: 1,
      recurringTransactionId: 're-1',
      recurringOwnerId: 'profile-1',
    }
    api.net.reply(200, [
      {
        occurrence: {
          ...occurrenceRow,
          status: 'confirmed',
          transactionId: 'tx-1',
        },
        recurringTransaction: templateRow,
        transaction,
      },
    ])

    const [item] = await repo.listRecentlyConfirmed('house-1', '2026-11-30')

    expect(item.transaction.amountCents).toBe(120000)
    expect(item.occurrence.status).toBe('confirmed')
    expect(api.net.last.path).toBe(
      '/v1/households/house-1/recurring/recently-posted',
    )
    expect(api.net.last.query).toEqual({ since: '2026-11-30' })
  })
})
