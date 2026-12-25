import { palette } from '@budget/tokens/palette'
import { describe, expect, it } from 'vitest'
import { categoryColor, themeColors } from '@/lib/theme'

describe('themeColors', () => {
  it('gives the dark palette for dark and the light one otherwise', () => {
    expect(themeColors('dark')).toBe(palette.dark)
    expect(themeColors('light')).toBe(palette.light)
    expect(themeColors(undefined)).toBe(palette.light)
  })
})

describe('categoryColor', () => {
  it('draws a swatch with its token for the scheme, case-insensitively', () => {
    expect(categoryColor('#378add', 'light')).toBe(
      palette.light['category-blue'],
    )
    expect(categoryColor('#378ADD', 'dark')).toBe(palette.dark['category-blue'])
  })

  it('falls back to the stored hex, or nothing', () => {
    expect(categoryColor('#123456', 'light')).toBe('#123456')
    expect(categoryColor(null, 'light')).toBeUndefined()
  })
})
