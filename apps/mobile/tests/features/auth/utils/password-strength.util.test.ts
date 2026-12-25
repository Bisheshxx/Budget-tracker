import { describe, expect, it } from 'vitest'
import { passwordStrength } from '@/features/auth/utils/password-strength.util'

describe('passwordStrength', () => {
  it('grows from nothing to strong', () => {
    const steps = ['', 'abc', 'abcdefgh', 'abcdefg1', 'abcdefghijk1'].map(
      passwordStrength,
    )
    expect(steps.map((step) => step.tone)).toEqual([
      'expense',
      'expense',
      'primary',
      'income',
      'income',
    ])
    const shares = steps.map((step) => step.share)
    expect(shares).toEqual([...shares].sort((a, b) => a - b))
    expect(shares.at(-1)).toBe(1)
  })

  it('counts what is missing', () => {
    expect(passwordStrength('abc').text).toBe('Too short: 5 more to go.')
  })
})
