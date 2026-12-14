import { beforeEach, describe, expect, it } from 'vitest'
import { createTestApi } from '../../helpers/api.ts'
import { ApiCategoryRepository } from '#/data/categories/api-categories-repository.ts'

const row = {
  id: 'cat-1',
  householdId: 'house-1',
  name: 'Groceries',
  colorHex: '#2a9d8f',
  icon: 'cart',
  isSystem: false,
  isDefault: false,
  createdAt: '2026-12-01T00:00:00Z',
}

let api: ReturnType<typeof createTestApi>
let repo: ApiCategoryRepository

beforeEach(() => {
  api = createTestApi()
  api.signIn()
  repo = new ApiCategoryRepository(api.client)
})

describe('ApiCategoryRepository', () => {
  it("lists the household's available categories", async () => {
    api.net.reply(200, [row])

    await expect(repo.listAvailable('house-1')).resolves.toEqual([row])
    expect(api.net.last.path).toBe('/v1/households/house-1/categories')
  })

  it('pages with an opaque cursor', async () => {
    api.net.reply(200, { items: [row], nextCursor: 'next-1' })

    await expect(
      repo.listAvailablePage('house-1', { limit: 20, cursor: 'cur-1' }),
    ).resolves.toEqual({ items: [row], nextCursor: 'next-1' })
    expect(api.net.last.path).toBe('/v1/households/house-1/categories/page')
    expect(api.net.last.query).toEqual({ limit: '20', cursor: 'cur-1' })
  })

  it('omits the cursor on the first page', async () => {
    api.net.reply(200, { items: [], nextCursor: null })

    await repo.listAvailablePage('house-1', { limit: 20 })
    expect(api.net.last.query).toEqual({ limit: '20' })
  })

  it('creates under the household, with an idempotency key', async () => {
    api.net.reply(201, row)

    await repo.create({
      householdId: 'house-1',
      name: 'Groceries',
      colorHex: '#2a9d8f',
      icon: 'cart',
    })

    expect(api.net.last).toMatchObject({
      method: 'POST',
      path: '/v1/households/house-1/categories',
      body: { name: 'Groceries', colorHex: '#2a9d8f', icon: 'cart' },
    })
    expect(api.net.last.headers.get('Idempotency-Key')).toMatch(
      /^[0-9a-f-]{36}$/,
    )
  })

  it('sends a fresh idempotency key for each create', async () => {
    api.net.reply(201, row).reply(201, row)
    const input = {
      householdId: 'house-1',
      name: 'Groceries',
      colorHex: '#2a9d8f',
      icon: null,
    }

    await repo.create(input)
    await repo.create(input)

    const [a, b] = api.net.requests.map((r) => r.headers.get('Idempotency-Key'))
    expect(a).not.toBe(b)
  })

  it('maps a duplicate name to `conflict`', async () => {
    api.net.fail(409, 'category.name-taken', 'You already have that category.')

    await expect(
      repo.create({
        householdId: 'house-1',
        name: 'x',
        colorHex: '#000000',
        icon: null,
      }),
    ).rejects.toMatchObject({ code: 'conflict', reason: 'category.name-taken' })
  })

  it('updates and deletes by category id', async () => {
    api.net.reply(200, row).reply(204)

    await repo.update('cat-1', {
      name: 'Food',
      colorHex: '#2a9d8f',
      icon: null,
    })
    await repo.delete('cat-1')

    expect(api.net.requests.map((r) => [r.method, r.path, r.body])).toEqual([
      [
        'PUT',
        '/v1/categories/cat-1',
        { name: 'Food', colorHex: '#2a9d8f', icon: null },
      ],
      ['DELETE', '/v1/categories/cat-1', undefined],
    ])
  })
})
