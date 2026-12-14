import { beforeEach, describe, expect, it } from 'vitest'
import { createTestApi } from '../../helpers/api.ts'
import { ApiHouseholdRepository } from '#/data/households/api-households-repository.ts'

const permissions = {
  contributorsCanEditOthers: false,
  contributorsCanDeleteOthers: false,
  contributorsCanManageCategories: true,
  contributorsCanInvite: false,
}

const householdRow = {
  id: 'house-1',
  name: 'Home',
  isPersonal: false,
  currency: 'AUD',
  periodStartDay: '15',
  timeZone: 'Australia/Sydney',
  role: 'admin',
  permissions,
}

let api: ReturnType<typeof createTestApi>
let repo: ApiHouseholdRepository

beforeEach(() => {
  api = createTestApi()
  api.signIn()
  repo = new ApiHouseholdRepository(api.client)
})

describe('ApiHouseholdRepository', () => {
  it("lists the caller's households with their role", async () => {
    api.net.reply(200, [
      householdRow,
      { ...householdRow, id: 'h-2', role: 'contributor' },
    ])

    const [home, other] = await repo.listMine()

    expect(home).toEqual({ ...householdRow, periodStartDay: 15 })
    expect(other.role).toBe('contributor')
    expect(api.net.last.path).toBe('/v1/households')
  })

  it('creates a household and returns its id', async () => {
    api.net.reply(201, householdRow)
    const input = {
      name: 'Home',
      currency: 'AUD',
      periodStartDay: 15,
      timeZone: 'Australia/Sydney',
    }

    await expect(repo.create(input)).resolves.toBe('house-1')
    expect(api.net.last).toMatchObject({ method: 'POST', body: input })
    expect(api.net.last.headers.has('Idempotency-Key')).toBe(true)
  })

  it('updates settings', async () => {
    api.net.reply(200, householdRow)
    const settings = {
      name: 'Home',
      currency: 'AUD',
      periodStartDay: 1,
      timeZone: 'UTC',
      permissions,
    }

    await repo.updateSettings('house-1', settings)
    expect(api.net.last).toMatchObject({
      method: 'PUT',
      path: '/v1/households/house-1/settings',
      body: settings,
    })
  })

  it('reports an Admin-only action as `forbidden`', async () => {
    api.net.fail(403, 'household.admin-only')

    await expect(repo.removeMember('house-1', 'p-2')).rejects.toMatchObject({
      code: 'forbidden',
      reason: 'household.admin-only',
    })
  })

  it('lists people and manages membership', async () => {
    api.net
      .reply(200, [
        {
          profileId: 'p-1',
          displayName: 'Sam',
          avatarUrl: null,
          role: 'admin',
          joinedAt: '2026-12-01T00:00:00Z',
          leftAt: null,
        },
      ])
      .reply(204)
      .reply(204)
      .reply(204)

    const [member] = await repo.listPeople('house-1')
    await repo.removeMember('house-1', 'p-2')
    await repo.transferAdmin('house-1', 'p-3')
    await repo.leave('house-1', true)

    expect(member.role).toBe('admin')
    expect(api.net.requests.map((r) => [r.method, r.path, r.body])).toEqual([
      ['GET', '/v1/households/house-1/people', undefined],
      ['DELETE', '/v1/households/house-1/members/p-2', undefined],
      ['POST', '/v1/households/house-1/admin-transfer', { profileId: 'p-3' }],
      ['POST', '/v1/households/house-1/leave', { deleteIfLast: true }],
    ])
  })

  it('handles invites, keeping tokens out of URLs', async () => {
    const created = {
      id: 'inv-1',
      token: 'secret',
      expiresAt: '2026-12-14T00:00:00Z',
    }
    api.net
      .reply(200, [
        {
          id: 'inv-1',
          createdAt: '2026-12-07T00:00:00Z',
          expiresAt: created.expiresAt,
        },
      ])
      .reply(201, created)
      .reply(204)
      .reply(200, {
        householdId: 'house-1',
        householdName: 'Home',
        invitedBy: 'Sam',
        expiresAt: created.expiresAt,
      })
      .reply(200, { householdId: 'house-1' })

    await repo.listPendingInvites('house-1')
    await expect(repo.createInvite('house-1')).resolves.toEqual(created)
    await repo.revokeInvite('inv-1')
    await expect(repo.previewInvite('secret')).resolves.toMatchObject({
      householdName: 'Home',
    })
    await expect(repo.acceptInvite('secret')).resolves.toBe('house-1')

    expect(api.net.requests.map((r) => [r.method, r.path, r.body])).toEqual([
      ['GET', '/v1/households/house-1/invites', undefined],
      ['POST', '/v1/households/house-1/invites', undefined],
      ['DELETE', '/v1/invites/inv-1', undefined],
      ['POST', '/v1/invites/preview', { token: 'secret' }],
      ['POST', '/v1/invites/accept', { token: 'secret' }],
    ])
    expect(api.net.requests.some((r) => r.url.href.includes('secret'))).toBe(
      false,
    )
  })
})
