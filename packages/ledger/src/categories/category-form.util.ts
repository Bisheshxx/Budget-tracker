import {
  CATEGORY_ICON_NAMES,
  DEFAULT_CATEGORY_COLOR,
  isCategoryIconName,
} from '@budget/domain/constants/categories.constant'
import type { CategoryFormValues } from '@budget/domain/schemas/category.schema'
import type { Category } from '@budget/domain/types/category.type'

/** The category form's starting values, blank or from an existing category. */
export function categoryToFormValues(category?: Category): CategoryFormValues {
  if (!category) {
    return {
      name: '',
      colorHex: DEFAULT_CATEGORY_COLOR,
      icon: CATEGORY_ICON_NAMES[0],
    }
  }
  return {
    name: category.name,
    // Stored as a plain string on the domain type, but always one of
    // CATEGORY_COLORS in practice — the create/update schema is the only writer.
    colorHex: category.colorHex as CategoryFormValues['colorHex'],
    // An icon this app doesn't know (e.g. removed from the list) falls back to
    // the default rather than failing validation on a field the user can't see.
    icon: isCategoryIconName(category.icon)
      ? category.icon
      : CATEGORY_ICON_NAMES[0],
  }
}

/** Whether another available category already has this name, ignoring case. */
export function categoryNameExists(
  categories: readonly Category[],
  category: Category | undefined,
  name: string,
): boolean {
  const normalizedName = name.trim().toLowerCase()
  return categories.some(
    (c) => c.id !== category?.id && c.name.toLowerCase() === normalizedName,
  )
}
