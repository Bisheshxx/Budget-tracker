// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import type { PeriodSummary } from '@budget/domain/types/transaction.type'
import { ledgerLoaded, ledgerPending } from '../helpers/ledger.ts'
import { freshQueryWrapper } from '../helpers/query-client.ts'

// Mock the ledger hook and fake the service so the hook is exercised
// without the network. vi.hoisted keeps the spies reachable in the factories.
const { useLedger } = vi.hoisted(() => ({ useLedger: vi.fn() }))
const { getPeriodSummary } = vi.hoisted(() => ({ getPeriodSummary: vi.fn() }))

vi.mock('#/use-ledger', () => ({ useLedger }))

const { usePeriodSummary } = await import('#/transactions/use-transactions.ts')

// Each render gets a fresh QueryClient (retries off) so failures surface fast.
const wrapper = freshQueryWrapper({ transactions: { getPeriodSummary } })

const summary: PeriodSummary = {
  incomeCents: 5000,
  expensesCents: 2000,
  netCents: 3000,
  byCategory: [{ categoryId: null, amountCents: 2000 }],
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('usePeriodSummary', () => {
  it('stays loading and never queries until the Household resolves', () => {
    useLedger.mockReturnValue(ledgerPending())

    const { result } = renderHook(() => usePeriodSummary(), { wrapper })

    expect(result.current.loading).toBe(true)
    expect(result.current.summary).toBeNull()
    expect(getPeriodSummary).not.toHaveBeenCalled()
  })

  it('queries the summary for the Household and exposes a 1-based day count', async () => {
    useLedger.mockReturnValue(ledgerLoaded({ periodStartDay: 25 }))
    getPeriodSummary.mockResolvedValue(summary)

    const { result } = renderHook(() => usePeriodSummary(), { wrapper })

    await waitFor(() => expect(result.current.summary).toEqual(summary))

    // Called with the Household id and a resolved Period range (start before end).
    expect(getPeriodSummary).toHaveBeenCalledWith(
      'house-1',
      expect.objectContaining({
        start: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        end: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      }),
    )
    expect(result.current.daysIntoPeriod).toBeGreaterThanOrEqual(1)
  })

  it('queries with explicit Range bounds when given, instead of the Period', () => {
    useLedger.mockReturnValue(ledgerLoaded({ periodStartDay: 25 }))
    getPeriodSummary.mockResolvedValue(summary)

    const bounds = { start: '2026-01-03', end: '2026-03-19' }
    renderHook(() => usePeriodSummary(bounds), { wrapper })

    // The Range bounds are threaded straight through — not the resolved Period.
    expect(getPeriodSummary).toHaveBeenCalledWith('house-1', bounds)
  })
})
