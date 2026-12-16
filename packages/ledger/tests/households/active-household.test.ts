import { describe, expect, it, vi } from 'vitest'
import { memoryPreferences } from '#/preferences.ts'
import {
  readActiveHouseholdId,
  writeActiveHouseholdId,
} from '#/households/active-household.ts'

describe('active Household preference', () => {
  it('is empty until a Household has been chosen', () => {
    expect(readActiveHouseholdId(memoryPreferences(), 'profile-1')).toBeNull()
  })

  it('remembers the choice per profile', () => {
    const preferences = memoryPreferences()

    writeActiveHouseholdId(preferences, 'profile-1', 'flat')
    writeActiveHouseholdId(preferences, 'profile-2', 'family')

    expect(readActiveHouseholdId(preferences, 'profile-1')).toBe('flat')
    expect(readActiveHouseholdId(preferences, 'profile-2')).toBe('family')
  })

  it('notifies subscribers on a change, until they unsubscribe', () => {
    const preferences = memoryPreferences()
    const listener = vi.fn()
    const unsubscribe = preferences.subscribe(listener)

    writeActiveHouseholdId(preferences, 'profile-1', 'flat')
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    writeActiveHouseholdId(preferences, 'profile-1', 'family')
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
