import { categoryColorToken } from '@budget/domain/utils/category-color.util'

/**
 * The CSS colour to paint a category with: its Graphite theme token
 * (`var(--category-<name>)`, which follows light / dark), or the stored hex
 * when the value isn't one of the swatches. See docs/adr/0017.
 */
export function categoryColor(colorHex: string | null | undefined) {
  const token = categoryColorToken(colorHex)
  return token ? `var(--${token})` : (colorHex ?? undefined)
}
