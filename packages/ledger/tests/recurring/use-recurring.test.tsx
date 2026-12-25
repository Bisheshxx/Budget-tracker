// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { queryKeys } from '#/query-keys'
import { resolvePeriod, todayYmd } from '@budget/domain/lib/period'
import { createQueryHarness } from '../helpers/query-client.ts'
import type { RecurringInput } from '#/recurring/recurring.schema.ts'
import type { RecurringOccurrence } from '@budget/domain/types/recurring.type'
import { ledger, ledgerLoaded, ledgerPending } from '../helpers/ledger.ts'

const { useLedger, service } = vi.hoisted(() => ({
  useLedger: vi.fn(),
  service: {
    listAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    deactivate: vi.fn(),
    delete: vi.fn(),
    hasConfirmedHistory: vi.fn(),
    skipUpcoming: vi.fn(),
    listRecentlyPosted: vi.fn(),
    undo: vi.fn(),
  },
}))

vi.mock('#/use-ledger', () => ({ useLedger }))

const {
  useRecurringTransactions,
  useCreateRecurring,
  useUpdateRecurring,
  useDeactivateRecurring,
  useDeleteRecurring,
  useHasConfirmedHistory,
  useSkipUpcoming,
  useRecentlyPosted,
  useUndoOccurrence,
} = await import('#/recurring/use-recurring.ts')

const signedIn = ledgerLoaded()
const input = { name: 'Rent' } as unknown as RecurringInput
const periodKey = resolvePeriod(todayYmd(), 1).start

const keys = {
  list: queryKeys.recurring.list('house-1'),
  recent: queryKeys.recurring.recent('house-1', periodKey),
  txList: queryKeys.transactions.infinite('house-1', {
    from: '2026-06-01',
    to: '2026-07-01',
  }),
  txSummary: queryKeys.transactions.periodSummary('house-1', {
    start: '2026-06-01',
    end: '2026-07-01',
  }),
  report: queryKeys.reports.report('house-1', 'period', '2026-06'),
}

// The table-driven cases below run several differently-typed mutation hooks
// through one body, so they are widened to this common shape.
type AnyMutationHook = () => {
  mutateAsync: (variables: unknown) => Promise<unknown>
}

afterEach(() => vi.clearAllMocks())

describe('useRecurringTransactions', () => {
  it('stays loading and never queries until the Household resolves', () => {
    useLedger.mockReturnValue(ledgerPending())

    const { result } = renderHook(() => useRecurringTransactions(), {
      wrapper: createQueryHarness({ recurring: service }).wrapper,
    })

    expect(result.current.loading).toBe(true)
    expect(service.listAll).not.toHaveBeenCalled()
  })

  it('lists every template of the Household', async () => {
    useLedger.mockReturnValue(signedIn)
    service.listAll.mockResolvedValue([{ id: 're-1' }])

    const { result } = renderHook(() => useRecurringTransactions(), {
      wrapper: createQueryHarness({ recurring: service }).wrapper,
    })

    await waitFor(() =>
      expect(result.current.recurringTransactions).toEqual([{ id: 're-1' }]),
    )
    expect(service.listAll).toHaveBeenCalledWith('house-1')
  })

  it('surfaces a query error', async () => {
    useLedger.mockReturnValue(signedIn)
    service.listAll.mockRejectedValue(new Error('down'))

    const { result } = renderHook(() => useRecurringTransactions(), {
      wrapper: createQueryHarness({ recurring: service }).wrapper,
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})

describe('template mutations', () => {
  it('create rejects without calling the service when no Household is loaded', async () => {
    useLedger.mockReturnValue(ledgerPending(false))

    const { result } = renderHook(() => useCreateRecurring(), {
      wrapper: createQueryHarness({ recurring: service }).wrapper,
    })

    await expect(result.current.mutateAsync(input)).rejects.toThrow(
      'No group loaded',
    )
    expect(service.create).not.toHaveBeenCalled()
  })

  it.each([
    ['create', () => useCreateRecurring(), input, [ledger, input, todayYmd()]],
    [
      'update',
      () => useUpdateRecurring(),
      { id: 're-1', input },
      ['re-1', input, todayYmd()],
    ],
    ['deactivate', () => useDeactivateRecurring(), 're-1', ['re-1']],
    ['delete', () => useDeleteRecurring(), 're-1', ['re-1']],
    [
      'skipUpcoming',
      () => useSkipUpcoming(),
      { recurringTransactionId: 're-1', occurrenceDate: '2026-06-05' },
      ['re-1', '2026-06-05'],
    ],
  ] as const)(
    '%s calls the service and refreshes the template list',
    async (name, useHook, variables, expectedArgs) => {
      useLedger.mockReturnValue(signedIn)
      service[name].mockResolvedValue(undefined)
      const harness = createQueryHarness({ recurring: service })
      harness.seed(keys.list, keys.txList)

      const { result } = renderHook(useHook as AnyMutationHook, {
        wrapper: harness.wrapper,
      })
      await result.current.mutateAsync(variables)

      expect(service[name]).toHaveBeenCalledWith(...expectedArgs)
      expect(harness.isStale(keys.list)).toBe(true)
      expect(harness.isStale(keys.txList)).toBe(false)
    },
  )
})

describe('useHasConfirmedHistory', () => {
  it('asks the service about that template', async () => {
    service.hasConfirmedHistory.mockResolvedValue(true)

    const { result } = renderHook(() => useHasConfirmedHistory('re-1'), {
      wrapper: createQueryHarness({ recurring: service }).wrapper,
    })

    await waitFor(() => expect(result.current.data).toBe(true))
    expect(service.hasConfirmedHistory).toHaveBeenCalledWith('re-1')
  })
})

describe('useRecentlyPosted', () => {
  it('lists occurrences posted since the start of the current Period', async () => {
    useLedger.mockReturnValue(signedIn)
    service.listRecentlyPosted.mockResolvedValue([{ occurrence: { id: 'o' } }])

    const { result } = renderHook(() => useRecentlyPosted(), {
      wrapper: createQueryHarness({ recurring: service }).wrapper,
    })

    await waitFor(() => expect(result.current.items).toHaveLength(1))
    expect(service.listRecentlyPosted).toHaveBeenCalledWith(
      'house-1',
      periodKey,
    )
  })

  it('does not query before the profile resolves', () => {
    useLedger.mockReturnValue(ledgerPending())

    renderHook(() => useRecentlyPosted(), {
      wrapper: createQueryHarness({ recurring: service }).wrapper,
    })

    expect(service.listRecentlyPosted).not.toHaveBeenCalled()
  })
})

describe('useUndoOccurrence', () => {
  it('undoes the post and refreshes the recent list, totals and reports', async () => {
    useLedger.mockReturnValue(signedIn)
    service.undo.mockResolvedValue(undefined)
    const harness = createQueryHarness({ recurring: service })
    harness.seed(...Object.values(keys))
    const occurrence = { id: 'occ-1' } as RecurringOccurrence

    const { result } = renderHook(() => useUndoOccurrence(), {
      wrapper: harness.wrapper,
    })
    await result.current.mutateAsync(occurrence)

    expect(service.undo).toHaveBeenCalledWith(occurrence)
    expect(harness.isStale(keys.recent)).toBe(true)
    expect(harness.isStale(keys.txList)).toBe(true)
    expect(harness.isStale(keys.txSummary)).toBe(true)
    expect(harness.isStale(keys.report)).toBe(true)
  })
})
