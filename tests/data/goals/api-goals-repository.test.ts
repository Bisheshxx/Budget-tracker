// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createTestApi } from '../../helpers/api.ts'
import { goal } from '../../helpers/goal.ts'
import { ApiGoalRepository } from '#/data/goals/api-goals-repository.ts'

const TERMS = { limitCents: 60000, rewardName: 'Beer', rewardCents: 2000 }

let api: ReturnType<typeof createTestApi>
let repo: ApiGoalRepository

beforeEach(() => {
  localStorage.clear()
  api = createTestApi()
  api.signIn()
  repo = new ApiGoalRepository(api.client)
})

afterEach(() => {
  api.session.clear()
})

describe('ApiGoalRepository', () => {
  it('reads the three current windows, with and without a goal', async () => {
    api.net.reply(200, [
      {
        cadence: 'monthly',
        windowStart: '2026-11-01',
        windowEnd: '2026-12-01',
        goal: goal(),
      },
      {
        cadence: 'yearly',
        windowStart: '2026-01-01',
        windowEnd: '2027-01-01',
        goal: null,
      },
    ])

    await expect(repo.listCurrent()).resolves.toEqual([
      {
        cadence: 'monthly',
        windowStart: '2026-11-01',
        windowEnd: '2026-12-01',
        goal: goal(),
      },
      {
        cadence: 'yearly',
        windowStart: '2026-01-01',
        windowEnd: '2027-01-01',
        goal: null,
      },
    ])
    expect(api.net.last).toMatchObject({
      method: 'GET',
      path: '/v1/goals/current',
    })
    expect(api.net.last.headers.get('Authorization')).toBe('Bearer access-1')
  })

  it('narrows integers the OpenAPI types allow as strings', async () => {
    api.net.reply(200, [{ ...goal(), spentCents: '4294967296' }])

    await expect(repo.listPendingCelebrations()).resolves.toEqual([
      goal({ spentCents: 4294967296 }),
    ])
  })

  it('pages the history with the opaque cursor', async () => {
    api.net.reply(200, { items: [goal()], nextCursor: 'next-1' })

    await expect(repo.listPage('cursor-1')).resolves.toEqual({
      items: [goal()],
      nextCursor: 'next-1',
    })
    expect(api.net.last).toMatchObject({
      method: 'GET',
      path: '/v1/goals',
      query: { cursor: 'cursor-1' },
    })
  })

  it('creates a goal for a cadence with an idempotency key', async () => {
    api.net.reply(201, goal({ status: 'active' }))

    await expect(repo.create('monthly', TERMS)).resolves.toMatchObject({
      id: 'goal-1',
      status: 'active',
    })
    expect(api.net.last).toMatchObject({
      method: 'POST',
      path: '/v1/goals',
      body: { cadence: 'monthly', ...TERMS },
    })
    expect(api.net.last.headers.get('Idempotency-Key')).toBeTruthy()
  })

  it('replaces the terms of a goal', async () => {
    api.net.reply(200, goal())

    await repo.update('goal-1', TERMS)

    expect(api.net.last).toMatchObject({
      method: 'PATCH',
      path: '/v1/goals/goal-1',
      body: TERMS,
    })
  })

  it('deletes a goal', async () => {
    api.net.reply(204)

    await repo.remove('goal-1')

    expect(api.net.last).toMatchObject({
      method: 'DELETE',
      path: '/v1/goals/goal-1',
    })
  })

  it('stamps goals as celebrated', async () => {
    api.net.reply(204)

    await repo.markCelebrated(['goal-1', 'goal-2'])

    expect(api.net.last).toMatchObject({
      method: 'POST',
      path: '/v1/goals/celebrations',
      body: { goalIds: ['goal-1', 'goal-2'] },
    })
  })

  it('maps a second goal for the same window to a conflict', async () => {
    api.net.fail(409, 'goal.already-exists', 'You already have a goal.')

    await expect(repo.create('monthly', TERMS)).rejects.toMatchObject({
      name: 'DataError',
      code: 'conflict',
      reason: 'goal.already-exists',
    })
  })

  it('maps a goal that is gone to not-found', async () => {
    api.net.fail(404, 'goal.not-found', 'No such goal.')

    await expect(repo.update('goal-1', TERMS)).rejects.toMatchObject({
      code: 'not-found',
      reason: 'goal.not-found',
    })
  })

  it('maps rejected terms to invalid', async () => {
    api.net.fail(422, 'validation.failed', 'The reward must be less.')

    await expect(repo.create('monthly', TERMS)).rejects.toMatchObject({
      code: 'invalid',
      reason: 'validation.failed',
    })
  })
})
