import { describe, expect, it, vi } from 'vitest'
import { GoalService } from '#/goals/goal-service.ts'
import type { IGoalRepository } from '@budget/api/goals/IGoalRepository'

function makeFakeRepo() {
  return {
    listCurrent: vi.fn(async () => []),
    listPage: vi.fn(async () => ({ items: [], nextCursor: null })),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(async () => {}),
    listPendingCelebrations: vi.fn(async () => []),
    markCelebrated: vi.fn(async (_ids: string[]) => {}),
  } satisfies IGoalRepository
}

describe('GoalService', () => {
  it('converts the terms to cents and trims the reward name', async () => {
    const repo = makeFakeRepo()

    await new GoalService(repo).create('yearly', {
      limit: 600.5,
      rewardName: '  Beer ',
      rewardAmount: 20,
    })

    expect(repo.create).toHaveBeenCalledWith('yearly', {
      limitCents: 60050,
      rewardName: 'Beer',
      rewardCents: 2000,
    })
  })

  it('rejects a reward that costs as much as the limit', async () => {
    const repo = makeFakeRepo()

    await expect(
      new GoalService(repo).update('goal-1', {
        limit: 20,
        rewardName: 'Beer',
        rewardAmount: 20,
      }),
    ).rejects.toThrow()
    expect(repo.update).not.toHaveBeenCalled()
  })

  it('stamps celebrations in batches of at most 20', async () => {
    const repo = makeFakeRepo()
    const ids = Array.from({ length: 45 }, (_, i) => `goal-${i}`)

    await new GoalService(repo).markCelebrated(ids)

    expect(
      repo.markCelebrated.mock.calls.map(([batch]) => batch.length),
    ).toEqual([20, 20, 5])
  })

  it('passes reads and removal straight through to the repository', async () => {
    const repo = makeFakeRepo()
    const service = new GoalService(repo)

    await service.listCurrent()
    await service.listPage('cursor-1')
    await service.listPendingCelebrations()
    await service.remove('goal-1')

    expect(repo.listCurrent).toHaveBeenCalledWith()
    expect(repo.listPage).toHaveBeenCalledWith('cursor-1')
    expect(repo.listPendingCelebrations).toHaveBeenCalledWith()
    expect(repo.remove).toHaveBeenCalledWith('goal-1')
  })
})
