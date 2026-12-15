import { describe, expect, it, vi } from 'vitest'
import { CategoryService } from '#/features/categories/services/category-service.ts'
import type {
  Category,
  CategoryCreate,
  CategoryUpdate,
} from '@budget/domain/types/category.type'
import type { ICategoryRepository } from '@budget/api/categories/ICategoryRepository'
import type { Page } from '@budget/domain/types/page.type'

const scope = { householdId: 'house-1', profileId: 'profile-1' }

function makeFakeRepo(overrides: Partial<ICategoryRepository> = {}) {
  return {
    listAvailable: vi.fn(async (_householdId: string) => [] as Category[]),
    listAvailablePage: vi.fn(
      async (_householdId: string): Promise<Page<Category>> => ({
        items: [],
        nextCursor: null,
      }),
    ),
    create: vi.fn(
      async (input: CategoryCreate): Promise<Category> => ({
        id: 'cat-1',
        isSystem: false,
        isDefault: false,
        createdAt: '2026-01-01T00:00:00.000Z',
        ...input,
      }),
    ),
    update: vi.fn(
      async (categoryId: string, input: CategoryUpdate): Promise<Category> => ({
        id: categoryId,
        householdId: 'house-1',
        isSystem: false,
        isDefault: false,
        createdAt: '2026-01-01T00:00:00.000Z',
        ...input,
      }),
    ),
    delete: vi.fn(async (_categoryId: string) => {}),
    ...overrides,
  } satisfies ICategoryRepository
}

function makeCategory(overrides: Partial<Category> = {}): Category {
  return {
    id: 'cat-1',
    householdId: 'house-1',
    name: 'Groceries',
    colorHex: '#639922',
    icon: 'utensils',
    isSystem: false,
    isDefault: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('CategoryService', () => {
  describe('listAvailable', () => {
    it('delegates to the repository', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await service.listAvailable('house-1')

      expect(repo.listAvailable).toHaveBeenCalledWith('house-1')
    })

    it('delegates page requests to the repository', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await service.listAvailablePage('house-1', { limit: 20 })

      expect(repo.listAvailablePage).toHaveBeenCalledWith('house-1', {
        limit: 20,
      })
    })
  })

  describe('create', () => {
    it('persists a validated category in the Household', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await service.create(scope, {
        name: 'Groceries',
        colorHex: '#639922',
        icon: 'utensils',
      })

      expect(repo.create).toHaveBeenCalledWith({
        householdId: 'house-1',
        name: 'Groceries',
        colorHex: '#639922',
        icon: 'utensils',
      })
    })

    it('maps an omitted icon to null', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await service.create(scope, {
        name: 'Misc',
        colorHex: '#888780',
      })

      expect(repo.create).toHaveBeenCalledWith(
        expect.objectContaining({ icon: null }),
      )
    })

    it('rejects a blank name and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await expect(
        service.create(scope, { name: '   ', colorHex: '#888780' }),
      ).rejects.toThrow('Enter a name')
      expect(repo.create).not.toHaveBeenCalled()
    })
  })

  describe('update', () => {
    it('persists validated editable fields for a non-system category', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)
      const category = makeCategory({ id: 'cat-9', isSystem: false })

      await service.update(category, {
        name: '  Dining  ',
        colorHex: '#D4537E',
        icon: 'utensils',
      })

      expect(repo.update).toHaveBeenCalledWith('cat-9', {
        name: 'Dining',
        colorHex: '#D4537E',
        icon: 'utensils',
      })
    })

    it('maps an omitted icon to null', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await service.update(makeCategory(), {
        name: 'Misc',
        colorHex: '#888780',
      })

      expect(repo.update).toHaveBeenCalledWith(
        'cat-1',
        expect.objectContaining({ icon: null }),
      )
    })

    it('rejects a blank name and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await expect(
        service.update(makeCategory(), {
          name: '   ',
          colorHex: '#888780',
        }),
      ).rejects.toThrow('Enter a name')
      expect(repo.update).not.toHaveBeenCalled()
    })

    it('refuses to edit a system category and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await expect(
        service.update(makeCategory({ isSystem: true, householdId: null }), {
          name: 'System',
          colorHex: '#888780',
        }),
      ).rejects.toThrow('System categories cannot be edited')
      expect(repo.update).not.toHaveBeenCalled()
    })
  })

  describe('delete', () => {
    it('deletes a non-system category by id', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await service.delete(makeCategory({ id: 'cat-9', isSystem: false }))

      expect(repo.delete).toHaveBeenCalledWith('cat-9')
    })

    it('refuses to delete a system category and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new CategoryService(repo)

      await expect(
        service.delete(makeCategory({ isSystem: true, householdId: null })),
      ).rejects.toThrow('System categories cannot be deleted')
      expect(repo.delete).not.toHaveBeenCalled()
    })
  })
})
