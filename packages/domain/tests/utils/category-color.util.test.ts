import { describe, expect, it } from 'vitest'
import { CATEGORY_COLORS } from '#/constants/categories.constant.ts'
import { categoryColorToken } from '#/utils/category-color.util.ts'

describe('categoryColorToken', () => {
  it('gives every swatch its own token', () => {
    const tokens = CATEGORY_COLORS.map((hex) => categoryColorToken(hex))
    expect(tokens.every((t) => t?.startsWith('category-'))).toBe(true)
    expect(new Set(tokens).size).toBe(CATEGORY_COLORS.length)
  })

  it('ignores letter case', () => {
    expect(categoryColorToken('#378add')).toBe('category-blue')
  })

  it('returns null for a colour outside the swatches, or none', () => {
    expect(categoryColorToken('#123456')).toBeNull()
    expect(categoryColorToken(null)).toBeNull()
    expect(categoryColorToken('')).toBeNull()
  })
})
