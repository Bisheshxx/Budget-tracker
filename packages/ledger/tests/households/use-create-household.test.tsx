// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { queryKeys } from '#/query-keys'
import { createQueryHarness } from '../helpers/query-client.ts'
import { memoryPreferences } from '#/preferences.ts'
import type { CreateHouseholdInput } from '#/households/household.schema'

const { useProfile, create } = vi.hoisted(() => ({
  useProfile: vi.fn(),
  create: vi.fn(),
}))

vi.mock('#/profile/use-profile', () => ({ useProfile }))

const { useCreateHousehold } =
  await import('#/households/use-create-household.ts')

const input: CreateHouseholdInput = {
  name: 'Flat',
  currency: 'AUD',
  periodStartDay: 25,
  timeZone: 'Pacific/Auckland',
}
const listKey = queryKeys.households.list('profile-1')
let preferences = memoryPreferences()
const storedActive = () => preferences.get('budget:active-household:profile-1')

afterEach(() => {
  vi.clearAllMocks()
  preferences = memoryPreferences()
})

describe('useCreateHousehold', () => {
  it('creates the group, refreshes the list and switches to it', async () => {
    useProfile.mockReturnValue({ profile: { id: 'profile-1' } })
    create.mockResolvedValue('house-9')
    const harness = createQueryHarness({ households: { create }, preferences })
    harness.seed(listKey)

    const { result } = renderHook(() => useCreateHousehold(), {
      wrapper: harness.wrapper,
    })
    await result.current.mutateAsync(input)

    expect(create).toHaveBeenCalledWith(input)
    expect(harness.isStale(listKey)).toBe(true)
    expect(storedActive()).toBe('house-9')
  })

  it("leaves other profiles' lists alone", async () => {
    useProfile.mockReturnValue({ profile: { id: 'profile-1' } })
    create.mockResolvedValue('house-9')
    const harness = createQueryHarness({ households: { create }, preferences })
    const otherKey = queryKeys.households.list('profile-2')
    harness.seed(otherKey)

    const { result } = renderHook(() => useCreateHousehold(), {
      wrapper: harness.wrapper,
    })
    await result.current.mutateAsync(input)

    expect(harness.isStale(otherKey)).toBe(false)
  })

  it('does not switch or refresh when creation fails', async () => {
    useProfile.mockReturnValue({ profile: { id: 'profile-1' } })
    create.mockRejectedValue(new Error('Unknown time zone'))
    const harness = createQueryHarness({ households: { create }, preferences })
    harness.seed(listKey)

    const { result } = renderHook(() => useCreateHousehold(), {
      wrapper: harness.wrapper,
    })

    await expect(result.current.mutateAsync(input)).rejects.toThrow(
      'Unknown time zone',
    )
    expect(harness.isStale(listKey)).toBe(false)
    expect(storedActive()).toBeNull()
  })
})
