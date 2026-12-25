import { describe, expect, it } from 'vitest'
import { errorMessage } from '@/lib/errors'

describe('errorMessage', () => {
  it("uses the error's own message, or the fallback when it has none", () => {
    expect(errorMessage(new Error('Name is taken'), 'Failed')).toBe(
      'Name is taken',
    )
    expect(errorMessage(new Error(''), 'Failed')).toBe('Failed')
    expect(errorMessage('boom', 'Failed')).toBe('Failed')
  })
})
