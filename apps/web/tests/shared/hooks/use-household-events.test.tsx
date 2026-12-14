// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { createQueryHarness } from '../../helpers/query-client.ts'
import { ledgerLoaded, ledgerPending } from '../../helpers/ledger.ts'
import { queryKeys } from '#/shared/lib/query-keys.ts'
import type { HouseholdChange } from '@budget/domain/types/realtime.type'

const { subscribe, useLedger } = vi.hoisted(() => ({
  subscribe: vi.fn(),
  useLedger: vi.fn(),
}))

vi.mock('#/data/realtime', () => ({ realtimeRepository: { subscribe } }))
vi.mock('#/shared/hooks/use-ledger', () => ({ useLedger }))

const { useHouseholdEvents } =
  await import('#/shared/hooks/use-household-events.ts')

afterEach(() => {
  vi.clearAllMocks()
})

describe('useHouseholdEvents', () => {
  it('refetches what a change names, for the active household', async () => {
    useLedger.mockReturnValue(ledgerLoaded())
    let onChange!: (change: HouseholdChange) => void
    subscribe.mockImplementation((_id, cb) => {
      onChange = cb
      return vi.fn()
    })
    const { wrapper, seed, isStale } = createQueryHarness()
    seed(
      queryKeys.categories.list('house-1'),
      queryKeys.transactions.infinite('house-1'),
    )

    renderHook(() => useHouseholdEvents(), { wrapper })
    expect(subscribe).toHaveBeenCalledWith('house-1', expect.any(Function))
    onChange({ householdId: 'house-1', resources: ['categories'] })

    await waitFor(() =>
      expect(isStale(queryKeys.categories.list('house-1'))).toBe(true),
    )
    expect(isStale(queryKeys.transactions.infinite('house-1'))).toBe(false)
  })

  it('waits for a household, and resubscribes when it changes', () => {
    const unsubscribe = vi.fn()
    subscribe.mockReturnValue(unsubscribe)
    useLedger.mockReturnValue(ledgerPending())
    const { wrapper } = createQueryHarness()

    const { rerender, unmount } = renderHook(() => useHouseholdEvents(), {
      wrapper,
    })
    expect(subscribe).not.toHaveBeenCalled()

    useLedger.mockReturnValue(ledgerLoaded())
    rerender()
    useLedger.mockReturnValue(ledgerLoaded({ householdId: 'house-2' }))
    rerender()

    expect(subscribe.mock.calls.map(([id]) => id)).toEqual([
      'house-1',
      'house-2',
    ])
    expect(unsubscribe).toHaveBeenCalledOnce()
    unmount()
    expect(unsubscribe).toHaveBeenCalledTimes(2)
  })
})
