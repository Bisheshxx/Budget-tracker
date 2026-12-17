// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement } from 'react'
import { resolvePeriod, todayYmd } from '@budget/domain/lib/period'
import type { ReactNode } from 'react'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { ledgerLoaded, ledgerPending } from '../helpers/ledger.ts'
import { withServices } from '../helpers/services.ts'

// Mock the ledger hook and fake the service so the hook is exercised
// without a backend; the hook's paging runs for real.
const { useLedger } = vi.hoisted(() => ({ useLedger: vi.fn() }))
const { listPage } = vi.hoisted(() => ({ listPage: vi.fn() }))

vi.mock('#/use-ledger', () => ({ useLedger }))

const { useTransactionsInfinite } =
  await import('#/transactions/use-transactions.ts')

const PAGE_SIZE = 25

// Build a transaction with only the fields the hook and cursor read.
function tx(id: string, transactionDate: string): Transaction {
  return {
    id,
    householdId: 'house-1',
    categoryId: null,
    type: 'expense',
    amountCents: 100,
    note: null,
    transactionDate,
    createdAt: `${transactionDate}T00:00:00Z`,
    createdBy: null,
    updatedBy: null,
    updatedAt: null,
    version: 1,
    recurringTransactionId: null,
    recurringOwnerId: null,
  }
}

const Services = withServices({ transactions: { listPage } })

// Each test gets a fresh QueryClient (retries off) so failures surface fast.
function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return createElement(Services, {
    children: createElement(QueryClientProvider, { client }, children),
  })
}

function mockProfile() {
  useLedger.mockReturnValue(ledgerLoaded({ periodStartDay: 25 }))
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('useTransactionsInfinite', () => {
  it('stays loading and never queries until the Household resolves', () => {
    useLedger.mockReturnValue(ledgerPending())

    const { result } = renderHook(() => useTransactionsInfinite(), { wrapper })

    expect(result.current.loading).toBe(true)
    expect(result.current.transactions).toEqual([])
    expect(listPage).not.toHaveBeenCalled()
  })

  it('defaults the first page to the current Period window, no cursor', async () => {
    mockProfile()
    listPage.mockResolvedValue({
      items: [tx('a', '2026-06-24')],
      nextCursor: null,
    })

    const { result } = renderHook(() => useTransactionsInfinite(), { wrapper })

    await waitFor(() => expect(result.current.transactions).toHaveLength(1))

    // The window is the Period resolved from the profile's start day — the same
    // range the "This Period" card shows.
    const period = resolvePeriod(todayYmd(), 25)
    expect(listPage).toHaveBeenCalledWith('house-1', {
      from: period.start,
      to: period.end,
      limit: PAGE_SIZE,
      cursor: undefined,
    })
  })

  it('queries with explicit Range bounds when given, instead of the Period', async () => {
    mockProfile()
    listPage.mockResolvedValue({ items: [], nextCursor: null })

    renderHook(
      () => useTransactionsInfinite({ from: '2026-01-03', to: '2026-03-19' }),
      { wrapper },
    )

    await waitFor(() => expect(listPage).toHaveBeenCalled())
    expect(listPage).toHaveBeenCalledWith('house-1', {
      from: '2026-01-03',
      to: '2026-03-19',
      limit: PAGE_SIZE,
      cursor: undefined,
    })
  })

  it("passes each page's opaque cursor to the next request and flattens pages", async () => {
    mockProfile()
    // A first page that says there is more, then a last page.
    const page1 = {
      items: Array.from({ length: PAGE_SIZE }, (_, i) =>
        tx(`row-${i}`, '2026-06-20'),
      ),
      nextCursor: 'cursor-after-page-1',
    }
    const page2 = { items: [tx('older-1', '2026-06-05')], nextCursor: null }
    listPage.mockResolvedValueOnce(page1).mockResolvedValueOnce(page2)

    const { result } = renderHook(
      () => useTransactionsInfinite({ from: '2026-06-01', to: '2026-07-01' }),
      { wrapper },
    )

    await waitFor(() =>
      expect(result.current.transactions).toHaveLength(PAGE_SIZE),
    )
    expect(result.current.hasNextPage).toBe(true)

    result.current.fetchNextPage()

    await waitFor(() =>
      expect(result.current.transactions).toHaveLength(PAGE_SIZE + 1),
    )
    // The second request passes back the cursor the first page returned.
    expect(listPage).toHaveBeenLastCalledWith('house-1', {
      from: '2026-06-01',
      to: '2026-07-01',
      limit: PAGE_SIZE,
      cursor: 'cursor-after-page-1',
    })
    // Pages flatten in order, and a null nextCursor ends the paging.
    expect(result.current.transactions.at(-1)?.id).toBe('older-1')
    expect(result.current.hasNextPage).toBe(false)
  })
})
