import { idempotent } from '../api/api-wire'
import { unwrap, unwrapVoid } from '../api/api-error'
import type { ApiClient } from '../api/api-client'
import type { components } from '../api/schema'
import type { ICategoryRepository } from './ICategoryRepository'
import type {
  Category,
  CategoryCreate,
  CategoryPageRequest,
  CategoryUpdate,
} from '@budget/domain/types/category.type'
import type { Page } from '@budget/domain/types/page.type'

type CategoryResponse = components['schemas']['CategoryResponse']

function toCategory(row: CategoryResponse): Category {
  return {
    id: row.id,
    householdId: row.householdId,
    name: row.name,
    colorHex: row.colorHex,
    icon: row.icon,
    isSystem: row.isSystem,
    isDefault: row.isDefault,
    createdAt: row.createdAt,
  }
}

// ICategoryRepository against the .NET API (ADR 0013). Lists are the system
// categories plus the household's own.
export class ApiCategoryRepository implements ICategoryRepository {
  constructor(private readonly client: ApiClient) {}

  async listAvailable(householdId: string): Promise<Category[]> {
    const rows = await unwrap(
      this.client.GET('/v1/households/{householdId}/categories', {
        params: { path: { householdId } },
      }),
    )
    return rows.map(toCategory)
  }

  async listAvailablePage(
    householdId: string,
    { limit, cursor }: CategoryPageRequest,
  ): Promise<Page<Category>> {
    const page = await unwrap(
      this.client.GET('/v1/households/{householdId}/categories/page', {
        params: { path: { householdId }, query: { limit, cursor } },
      }),
    )
    return { items: page.items.map(toCategory), nextCursor: page.nextCursor }
  }

  async create({
    householdId,
    name,
    colorHex,
    icon,
  }: CategoryCreate): Promise<Category> {
    return toCategory(
      await unwrap(
        this.client.POST('/v1/households/{householdId}/categories', {
          params: { path: { householdId } },
          body: { name, colorHex, icon },
          ...idempotent(),
        }),
      ),
    )
  }

  async update(categoryId: string, input: CategoryUpdate): Promise<Category> {
    return toCategory(
      await unwrap(
        this.client.PUT('/v1/categories/{categoryId}', {
          params: { path: { categoryId } },
          body: input,
        }),
      ),
    )
  }

  async delete(categoryId: string): Promise<void> {
    await unwrapVoid(
      this.client.DELETE('/v1/categories/{categoryId}', {
        params: { path: { categoryId } },
      }),
    )
  }
}
