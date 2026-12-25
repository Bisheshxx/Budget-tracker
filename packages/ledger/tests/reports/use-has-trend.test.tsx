// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { ledgerLoaded, ledgerPending } from '../helpers/ledger.ts'
import { freshQueryWrapper } from '../helpers/query-client.ts'

const { useLedger, hasEntriesBefore } = vi.hoisted(() => ({
  useLedger: vi.fn(),
  hasEntriesBefore: vi.fn(),
}))
vi.mock('#/use-ledger', () => ({ useLedger }))

const { useHasTrend } = await import('#/reports/use-has-trend.ts')

const custom = { from: '2026-12-11', to: '2026-12-20' }

afterEach(() => vi.clearAllMocks())

describe('useHasTrend', () => {
  it('asks for entries from before the middle of the previous window', async () => {
    const wrapper = freshQueryWrapper({ transactions: { hasEntriesBefore } })
    useLedger.mockReturnValue(ledgerLoaded())
    hasEntriesBefore.mockResolvedValue(true)

    const { result } = renderHook(() => useHasTrend('custom', custom), {
      wrapper,
    })

    expect(result.current).toBe(false)
    await waitFor(() => expect(result.current).toBe(true))
    expect(hasEntriesBefore).toHaveBeenCalledWith('house-1', '2026-12-06')
  })

  it('has none without a Household', () => {
    const wrapper = freshQueryWrapper({ transactions: { hasEntriesBefore } })
    useLedger.mockReturnValue(ledgerPending())
    const { result } = renderHook(() => useHasTrend('period'), { wrapper })
    expect(result.current).toBe(false)
    expect(hasEntriesBefore).not.toHaveBeenCalled()
  })
})
