import { describe, expect, it } from 'vitest'
import { parseAppearance } from '@/lib/appearance-preference'

describe('parseAppearance', () => {
  it('keeps a stored choice and otherwise follows the phone', () => {
    expect(parseAppearance('dark')).toBe('dark')
    expect(parseAppearance('light')).toBe('light')
    expect(parseAppearance(null)).toBe('system')
    expect(parseAppearance('sepia')).toBe('system')
  })
})
