import { memoryPreferences } from '@budget/ledger/preferences'
import { describe, expect, it } from 'vitest'
import { readSignUpName, rememberSignUpName } from '@/lib/sign-up-name'

describe('the name given when signing up', () => {
  it('is kept for that address only', () => {
    const preferences = memoryPreferences()
    rememberSignUpName(preferences, 'Alex@example.com', 'Alex')
    expect(readSignUpName(preferences, 'alex@example.com')).toBe('Alex')
    expect(readSignUpName(preferences, 'sam@example.com')).toBeNull()
    expect(readSignUpName(preferences, null)).toBeNull()
  })
})
