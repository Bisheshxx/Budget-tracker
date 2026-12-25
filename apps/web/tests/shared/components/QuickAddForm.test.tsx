// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import type {
  QuickAddFormValues,
  QuickAddInput,
} from '@budget/domain/schemas/transaction.schema'

vi.mock('@budget/ledger/transactions/use-transaction-mutations', () => ({
  useCreateTransaction: () => ({ mutateAsync: vi.fn() }),
  useUpdateTransaction: () => ({ mutateAsync: vi.fn() }),
}))
// The category picker reads the Household's categories; not under test here.
vi.mock('#/shared/components/CategoryPicker', () => ({
  CategoryPicker: () => null,
}))

const { QuickAddForm } = await import('#/shared/components/QuickAddForm.tsx')

// Radix's popover positioning needs ResizeObserver, which jsdom lacks.
beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const draft: QuickAddFormValues = {
  amount: '12.50',
  type: 'expense',
  categoryId: '',
  transactionDate: '2026-11-12',
  note: 'Coffee',
}

// The trigger shows the date in the runner's locale, as DatePicker formats it.
const shown = (date: Date) =>
  date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

function dayButton(label: string) {
  const day = Array.from(
    document.querySelectorAll<HTMLButtonElement>('button[data-day]'),
  ).find((b) => b.textContent === label)
  if (!day) throw new Error(`expected a day button labelled ${label}`)
  return day
}

describe('QuickAddForm date', () => {
  it('picks the date on the calendar and submits it as YYYY-MM-DD', async () => {
    const onConfirm = vi.fn(async (_values: QuickAddInput) => {})
    render(<QuickAddForm defaultValues={draft} onConfirm={onConfirm} />)

    // The trigger shows the current date; no native date input remains.
    expect(document.querySelector('input[type="date"]')).toBeNull()
    const trigger = () => screen.getByRole('button', { name: 'Date' })
    expect(trigger().textContent).toContain(shown(new Date(2026, 10, 12)))
    fireEvent.click(trigger())
    fireEvent.click(dayButton('20'))
    expect(trigger().textContent).toContain(shown(new Date(2026, 10, 20)))

    fireEvent.click(screen.getByRole('button', { name: 'Add transaction' }))

    await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce())
    expect(onConfirm.mock.calls[0][0]).toMatchObject({
      transactionDate: '2026-11-20',
    })
  })
})
