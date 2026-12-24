import { describe, expect, it } from 'vitest'
import { categoryColor } from '#/shared/utils/category-color.util'

describe('categoryColor', () => {
  it('paints a swatch with its theme token', () => {
    expect(categoryColor('#378ADD')).toBe('var(--category-blue)')
  })

  it('falls back to the stored value, or nothing', () => {
    expect(categoryColor('#123456')).toBe('#123456')
    expect(categoryColor(null)).toBeUndefined()
  })
})
