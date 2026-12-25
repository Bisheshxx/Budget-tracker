// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { ledgerLoaded, ledgerPending } from '../helpers/ledger.ts'
import { freshQueryWrapper } from '../helpers/query-client.ts'

const { useLedger, getDailySpending } = vi.hoisted(() => ({
  useLedger: vi.fn(),
  getDailySpending: vi.fn(),
}))
vi.mock('#/use-ledger', () => ({ useLedger }))

const { useDailySpending } = await import('#/reports/use-daily-spending.ts')

const wrapper = freshQueryWrapper({ transactions: { getDailySpending } })
const week = { start: '2026-12-21', end: '2026-12-28' }

afterEach(() => vi.clearAllMocks())

describe('useDailySpending', () => {
  it('reads the days of the active Household', async () => {
    useLedger.mockReturnValue(ledgerLoaded())
    getDailySpending.mockResolvedValue({ '2026-12-21': 500 })

    const { result } = renderHook(() => useDailySpending(week), { wrapper })

    await waitFor(() =>
      expect(result.current.days).toEqual({ '2026-12-21': 500 }),
    )
    expect(getDailySpending).toHaveBeenCalledWith('house-1', week)
  })

  it('fetches nothing without a Household, or when turned off', () => {
    useLedger.mockReturnValue(ledgerPending())
    renderHook(() => useDailySpending(week), { wrapper })
    useLedger.mockReturnValue(ledgerLoaded())
    renderHook(() => useDailySpending(week, false), { wrapper })
    expect(getDailySpending).not.toHaveBeenCalled()
  })
})
