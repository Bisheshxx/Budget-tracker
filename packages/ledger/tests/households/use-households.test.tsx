// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { createQueryHarness } from '../helpers/query-client.ts'
import { HouseholdService } from '#/households/household-service'
import { fakeHouseholdRepo, household } from '../helpers/household.ts'
import { memoryPreferences } from '#/preferences.ts'

const { useProfile, list } = vi.hoisted(() => ({
  useProfile: vi.fn(),
  list: vi.fn(),
}))

vi.mock('#/profile/use-profile', () => ({ useProfile }))
// Fake the data call, keep the real "which one is active" rule.
const real = new HouseholdService(fakeHouseholdRepo())
const households = { list, resolveActive: real.resolveActive.bind(real) }

const { useHouseholds } = await import('#/households/use-households.ts')

const personal = household({
  id: 'personal',
  name: 'Personal',
  isPersonal: true,
  role: 'admin',
})
const flat = household({ id: 'flat', name: 'Flat' })

let preferences = memoryPreferences()

afterEach(() => {
  vi.clearAllMocks()
  preferences = memoryPreferences()
})

function renderHouseholds() {
  return renderHook(() => useHouseholds(), {
    wrapper: createQueryHarness({ households, preferences }).wrapper,
  })
}

function signedIn() {
  useProfile.mockReturnValue({ profile: { id: 'profile-1' }, loading: false })
  list.mockResolvedValue([personal, flat])
}

describe('useHouseholds', () => {
  it('does not fetch until the profile is known', () => {
    useProfile.mockReturnValue({ profile: null, loading: true })

    const { result } = renderHouseholds()

    expect(result.current).toMatchObject({
      households: [],
      active: null,
      loading: true,
    })
    expect(list).not.toHaveBeenCalled()
  })

  it("lists the profile's Households and defaults to Personal", async () => {
    signedIn()

    const { result } = renderHouseholds()

    await waitFor(() => expect(result.current.active).toEqual(personal))
    expect(list).toHaveBeenCalledWith()
    expect(result.current.households).toEqual([personal, flat])
    expect(result.current.loading).toBe(false)
  })

  it('switches the active Household and remembers it for the profile', async () => {
    signedIn()
    const { result } = renderHouseholds()
    await waitFor(() => expect(result.current.active).toEqual(personal))

    act(() => result.current.setActive('flat'))

    expect(result.current.active).toEqual(flat)
    expect(preferences.get('budget:active-household:profile-1')).toBe('flat')
  })

  it('restores the remembered Household on a later visit', async () => {
    preferences.set('budget:active-household:profile-1', 'flat')
    signedIn()

    const { result } = renderHouseholds()

    await waitFor(() => expect(result.current.active).toEqual(flat))
  })

  it("never activates another profile's remembered Household", async () => {
    preferences.set('budget:active-household:profile-2', 'flat')
    signedIn()

    const { result } = renderHouseholds()

    await waitFor(() => expect(result.current.active).toEqual(personal))
  })

  it('falls back to Personal when the remembered group is gone', async () => {
    preferences.set('budget:active-household:profile-1', 'removed')
    signedIn()

    const { result } = renderHouseholds()

    await waitFor(() => expect(result.current.active).toEqual(personal))
  })
})
