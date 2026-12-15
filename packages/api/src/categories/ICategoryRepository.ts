import type {
  Category,
  CategoryCreate,
  CategoryPageRequest,
  CategoryUpdate,
} from '@budget/domain/types/category.type'
import type { Page } from '@budget/domain/types/page.type'

export interface ICategoryRepository {
  /** System categories + the Household's own, name-ordered. */
  listAvailable: (householdId: string) => Promise<Category[]>
  /** System categories + the Household's own, newest-created first, one page at a time. */
  listAvailablePage: (
    householdId: string,
    request: CategoryPageRequest,
  ) => Promise<Page<Category>>
  create: (input: CategoryCreate) => Promise<Category>
  update: (categoryId: string, input: CategoryUpdate) => Promise<Category>
  /**
   * Delete a category by id. Its transactions fall back to Uncategorized
   * (`categoryId` null). System categories can't be deleted, and nor can one a
   * Recurring Transaction still uses (`conflict`). The service guards system
   * rows before reaching here.
   */
  delete: (categoryId: string) => Promise<void>
}
