import { beforeEach, describe, expect, it } from 'vitest'
import { createTestApi } from '../../helpers/api.ts'
import { ApiProfileRepository } from '#/data/profile/api-profile-repository.ts'

const row = {
  id: 'profile-1',
  authUserId: 'user-1',
  displayName: 'Sam',
  email: 'sam@example.com',
  avatarUrl: null,
  currency: 'AUD',
  budgetPeriodStartDay: 15,
  monthlyBudgetTargetCents: 250000,
  onboardingCompletedAt: '2026-12-01T00:00:00Z',
  goalEmailsEnabled: true,
}

let api: ReturnType<typeof createTestApi>
let repo: ApiProfileRepository

beforeEach(() => {
  api = createTestApi()
  api.signIn()
  repo = new ApiProfileRepository(api.client)
})

describe('ApiProfileRepository', () => {
  it("reads the caller's own profile", async () => {
    api.net.reply(200, row)

    await expect(repo.getMine()).resolves.toEqual(row)
    expect(api.net.last).toMatchObject({ method: 'GET', path: '/v1/profile' })
  })

  it('narrows integers the OpenAPI types allow as strings', async () => {
    api.net.reply(200, { ...row, budgetPeriodStartDay: '15' })

    await expect(repo.getMine()).resolves.toMatchObject({
      budgetPeriodStartDay: 15,
    })
  })

  it('returns null when there is no profile', async () => {
    api.net.fail(404, 'profile.not-found')

    await expect(repo.getMine()).resolves.toBeNull()
  })

  it('rethrows other failures', async () => {
    api.net.fail(500, 'server.error')

    await expect(repo.getMine()).rejects.toMatchObject({ code: 'unknown' })
  })

  it('patches the profile', async () => {
    const patch = {
      displayName: 'Sam',
      currency: 'NZD',
      budgetPeriodStartDay: 1,
      monthlyBudgetTargetCents: 0,
      onboardingCompletedAt: '2026-12-07T00:00:00Z',
    }
    api.net.reply(200, { ...row, ...patch })

    await expect(repo.update(patch)).resolves.toMatchObject({ currency: 'NZD' })
    expect(api.net.last).toMatchObject({
      method: 'PATCH',
      path: '/v1/profile',
      body: patch,
    })
  })

  it('sends the Goals email switch only when it is given', async () => {
    const patch = {
      displayName: 'Sam',
      currency: 'AUD',
      budgetPeriodStartDay: 15,
      monthlyBudgetTargetCents: 250000,
      onboardingCompletedAt: '2026-12-01T00:00:00Z',
    }
    api.net.reply(200, row)
    api.net.reply(200, { ...row, goalEmailsEnabled: false })

    await repo.update(patch)
    expect(api.net.last.body).not.toHaveProperty('goalEmailsEnabled')

    await expect(
      repo.update({ ...patch, goalEmailsEnabled: false }),
    ).resolves.toMatchObject({ goalEmailsEnabled: false })
    expect(api.net.last.body).toMatchObject({ goalEmailsEnabled: false })
  })
})
