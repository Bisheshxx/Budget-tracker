// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import type { PeriodReport } from '@budget/domain/types/report.type'
import { ledgerLoaded, ledgerPending } from '../helpers/ledger.ts'
import { freshQueryWrapper } from '../helpers/query-client.ts'

// Mock the ledger hook and fake the service so the hook is exercised
// without the network. vi.hoisted keeps the spies reachable in the factories.
const { useLedger } = vi.hoisted(() => ({ useLedger: vi.fn() }))
const { getReport } = vi.hoisted(() => ({ getReport: vi.fn() }))

vi.mock('#/use-ledger', () => ({ useLedger }))

const { useReports } = await import('#/reports/use-reports.ts')

// Each render gets a fresh QueryClient (retries off) so failures surface fast.
const wrapper = freshQueryWrapper({ reports: { getReport } })

const report: PeriodReport = {
  comparison: {
    income: {
      currentCents: 0,
      previousCents: 0,
      deltaCents: 0,
      deltaPercent: null,
    },
    expenses: {
      currentCents: 0,
      previousCents: 0,
      deltaCents: 0,
      deltaPercent: null,
    },
    net: {
      currentCents: 0,
      previousCents: 0,
      deltaCents: 0,
      deltaPercent: null,
    },
    byCategory: [],
  },
  weeks: [],
  currentByCategory: [],
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('useReports', () => {
  it('stays loading and never queries until the Household resolves', () => {
    useLedger.mockReturnValue(ledgerPending())

    const { result } = renderHook(() => useReports(), { wrapper })

    expect(result.current.loading).toBe(true)
    expect(result.current.report).toBeNull()
    expect(getReport).not.toHaveBeenCalled()
  })

  it('queries the report for the Household, its today, and start day', async () => {
    useLedger.mockReturnValue(ledgerLoaded({ periodStartDay: 25 }))
    getReport.mockResolvedValue(report)

    const { result } = renderHook(() => useReports(), { wrapper })

    await waitFor(() => expect(result.current.report).toEqual(report))

    expect(getReport).toHaveBeenCalledWith(
      'house-1',
      expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      'period',
      25,
      expect.any(Number),
      undefined,
    )
  })

  it('queries a custom range as half-open bounds and skips the Period window key', async () => {
    useLedger.mockReturnValue(ledgerLoaded({ periodStartDay: 25 }))
    getReport.mockResolvedValue(report)

    const { result } = renderHook(
      () => useReports('custom', { from: '2026-01-03', to: '2026-01-10' }),
      { wrapper },
    )

    await waitFor(() => expect(result.current.report).toEqual(report))

    expect(getReport).toHaveBeenCalledWith(
      'house-1',
      expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      'custom',
      25,
      expect.any(Number),
      { start: '2026-01-03', end: '2026-01-11' },
    )
  })

  it('stays disabled for the custom view until a range is given', () => {
    useLedger.mockReturnValue(ledgerLoaded({ periodStartDay: 25 }))

    const { result } = renderHook(() => useReports('custom', null), {
      wrapper,
    })

    expect(result.current.loading).toBe(false)
    expect(getReport).not.toHaveBeenCalled()
  })

  it('surfaces a query error', async () => {
    useLedger.mockReturnValue(ledgerLoaded())
    getReport.mockRejectedValue(new Error('boom'))

    const { result } = renderHook(() => useReports(), { wrapper })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.report).toBeNull()
  })
})
