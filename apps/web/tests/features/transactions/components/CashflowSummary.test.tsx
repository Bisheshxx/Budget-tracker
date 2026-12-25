// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { PeriodSummary } from '@budget/domain/types/transaction.type'
import type { Category } from '@budget/domain/types/category.type'
import { ledgerLoaded, ledgerPending } from '@budget/ledger/testing/ledger'

// Mock the three hooks the component reads so it renders in isolation — no
// QueryClient, no network. vi.hoisted keeps the spies reachable in the
// factories.
const { usePeriodSummary } = vi.hoisted(() => ({ usePeriodSummary: vi.fn() }))
const { useLedger } = vi.hoisted(() => ({ useLedger: vi.fn() }))
const { useCategories } = vi.hoisted(() => ({ useCategories: vi.fn() }))
const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }))

vi.mock('@budget/ledger/transactions/use-transactions', () => ({
  usePeriodSummary,
}))
vi.mock('@budget/ledger/use-ledger', () => ({ useLedger }))
vi.mock('@budget/ledger/categories/use-categories', () => ({ useCategories }))
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }))

const { CashflowSummary } =
  await import('#/features/transactions/components/CashflowSummary.tsx')
const { formatRangeLabel } = await import('@budget/domain/utils/range.util')

const food: Category = {
  id: 'food',
  householdId: 'profile-1',
  name: 'Food',
  colorHex: '#abcabc',
  icon: null,
  isSystem: false,
  isDefault: false,
  createdAt: '2026-01-01T00:00:00.000Z',
}
const uncategorized: Category = {
  id: 'uncat',
  householdId: null,
  name: 'Uncategorized',
  colorHex: '#cccccc',
  icon: null,
  isSystem: true,
  isDefault: true,
  createdAt: '2026-01-01T00:00:00.000Z',
}

const summary: PeriodSummary = {
  incomeCents: 100000,
  expensesCents: 35000,
  netCents: 65000,
  byCategory: [
    { categoryId: 'food', amountCents: 30000 },
    { categoryId: null, amountCents: 5000 },
  ],
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-07-11T12:00:00.000Z'))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.clearAllMocks()
})

describe('CashflowSummary', () => {
  it('shows a loading state and hides the day count until the summary resolves', () => {
    usePeriodSummary.mockReturnValue({
      summary: null,
      daysIntoPeriod: 1,
      loading: true,
      isError: false,
      error: null,
    })
    useLedger.mockReturnValue(ledgerPending(false))
    useCategories.mockReturnValue({ categories: [] })

    render(<CashflowSummary />)

    expect(screen.getByText('Loading cashflow summary')).toBeDefined()
    expect(screen.queryByText(/of July/)).toBeNull()
  })

  it('renders income, expenses, remaining from income, the day count, and the category breakdown', () => {
    usePeriodSummary.mockReturnValue({
      summary,
      daysIntoPeriod: 20,
      loading: false,
      isError: false,
      error: null,
    })
    useLedger.mockReturnValue(ledgerLoaded())
    useCategories.mockReturnValue({ categories: [food, uncategorized] })

    render(<CashflowSummary />)

    expect(screen.getByText('Day 20 of July')).toBeDefined()
    expect(screen.getByText('Income in')).toBeDefined()
    expect(screen.getByText('Expenses out')).toBeDefined()
    expect(screen.getByText('Remaining from income')).toBeDefined()
    // Totals render through formatMoney.
    // Money in reads "+", money out "-".
    expect(screen.getByText('+$1,000.00')).toBeDefined()
    expect(screen.getByText('-$350.00')).toBeDefined()
    expect(screen.getByText('+$650.00')).toBeDefined()
    // Breakdown resolves the category name and the null bucket → Uncategorized.
    expect(screen.getByText('Food')).toBeDefined()
    expect(screen.getByText('Uncategorized')).toBeDefined()
    // Each category shows its share of total spend: 30000/35000 → 86%,
    // 5000/35000 → 14%.
    expect(screen.getByText('86%')).toBeDefined()
    expect(screen.getByText('14%')).toBeDefined()
    expect(screen.queryByText('Budget Target')).toBeNull()
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('shows the empty-breakdown message when there are no expenses', () => {
    usePeriodSummary.mockReturnValue({
      summary: {
        incomeCents: 0,
        expensesCents: 0,
        netCents: 0,
        byCategory: [],
      },
      daysIntoPeriod: 5,
      loading: false,
      isError: false,
      error: null,
    })
    useLedger.mockReturnValue(ledgerLoaded())
    useCategories.mockReturnValue({ categories: [] })

    render(<CashflowSummary />)

    expect(screen.getByText('No expenses yet in July.')).toBeDefined()
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('retitles to the Range and hides the Budget Target when a range is active', () => {
    usePeriodSummary.mockReturnValue({
      summary,
      daysIntoPeriod: 20,
      loading: false,
      isError: false,
      error: null,
    })
    useLedger.mockReturnValue(ledgerLoaded())
    useCategories.mockReturnValue({ categories: [food, uncategorized] })

    const range = { from: '2026-01-03', to: '2026-03-18' }
    render(<CashflowSummary range={range} />)

    // Title and filter button both show the formatted Range; the Period day
    // count is gone.
    expect(screen.getAllByText(formatRangeLabel(range))).toHaveLength(2)
    expect(screen.queryByText('July')).toBeNull()
    expect(screen.queryByText(/of July/)).toBeNull()
    expect(screen.queryByRole('progressbar')).toBeNull()
    // Cashflow totals + breakdown still render.
    expect(screen.getByText('Income in')).toBeDefined()
    expect(screen.getByText('Food')).toBeDefined()
  })
})
