// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { ledgerLoaded } from '@budget/ledger/testing/ledger'
import { defaultPermissions, household } from '@budget/ledger/testing/household'
import type { RecentlyPostedItem } from '@budget/api/recurring/IRecurringTransactionRepository'
import type { ReactNode } from 'react'

const { useRecentlyPosted, undo, useHouseholds } = vi.hoisted(() => ({
  useRecentlyPosted: vi.fn(),
  undo: vi.fn(),
  useHouseholds: vi.fn(),
}))

vi.mock('@budget/ledger/recurring/use-recurring', () => ({
  useRecentlyPosted,
  useUndoOccurrence: () => ({ mutateAsync: undo, isPending: false }),
}))
vi.mock('@budget/ledger/use-ledger', () => ({
  useLedger: () => ledgerLoaded(),
}))
vi.mock('@budget/ledger/households/use-households', () => ({ useHouseholds }))
vi.mock('#/shared/components/QuickAddForm', () => ({
  QuickAddForm: () => <p>edit form</p>,
}))
// Render a dialog's content whenever it is open, without a portal.
vi.mock('#/shared/components/Dialog', async () => {
  const { useUiStore } = await import('#/shared/stores/ui-store.ts')
  return {
    Dialog: ({ name, children }: { name: string; children: ReactNode }) =>
      useUiStore((s) => s.activeDialog === name) ? <div>{children}</div> : null,
  }
})

const { useUiStore } = await import('#/shared/stores/ui-store.ts')
const { RecentlyPosted } =
  await import('#/features/recurring/components/RecentlyPosted.tsx')

const item: RecentlyPostedItem = {
  occurrence: {
    id: 'occ-1',
    recurringTransactionId: 're-1',
    occurrenceDate: '2026-12-05',
    status: 'confirmed',
    transactionId: 'tx-1',
    createdAt: '2026-12-05T00:00:00Z',
  },
  recurringTransaction: {
    id: 're-1',
    householdId: 'house-1',
    createdBy: 'profile-1',
    categoryId: 'cat-1',
    name: 'Rent',
    amountCents: 120000,
    kind: 'expense',
    frequency: 'monthly',
    monthlyRule: { type: 'day-of-month', day: 5 },
    firstDueDate: '2026-12-05',
    active: true,
    createdAt: '2026-12-01T00:00:00Z',
    deactivatedAt: null,
  },
  transaction: {
    id: 'tx-1',
    householdId: 'house-1',
    categoryId: 'cat-1',
    type: 'expense',
    amountCents: 120000,
    note: 'Rent',
    transactionDate: '2026-12-05',
    createdAt: '2026-12-05T00:00:00Z',
    createdBy: null,
    updatedBy: null,
    updatedAt: null,
    version: 1,
    recurringTransactionId: 're-1',
    recurringOwnerId: 'profile-1',
  },
}

function asMember(
  role: 'admin' | 'contributor',
  toggles: { edit?: boolean; del?: boolean } = {},
) {
  useHouseholds.mockReturnValue({
    active: household({
      role,
      permissions: {
        ...defaultPermissions,
        contributorsCanEditOthers: toggles.edit ?? false,
        contributorsCanDeleteOthers: toggles.del ?? false,
      },
    }),
  })
}

beforeEach(() => {
  useRecentlyPosted.mockReturnValue({ items: [item], loading: false })
})

afterEach(() => {
  cleanup()
  // The dialog store is global: close whatever a test left open.
  useUiStore.getState().closeDialog()
  vi.clearAllMocks()
})

describe('RecentlyPosted', () => {
  it('renders nothing while nothing has posted', () => {
    asMember('admin')
    useRecentlyPosted.mockReturnValue({ items: [], loading: false })

    const { container } = render(<RecentlyPosted />)
    expect(container.innerHTML).toBe('')
  })

  it('offers the Admin Edit and Undo, and undoes after confirming', async () => {
    asMember('admin')
    undo.mockResolvedValue(undefined)
    render(<RecentlyPosted />)

    expect(screen.getByText('Rent')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    const buttons = await screen.findAllByRole('button', { name: 'Undo' })
    fireEvent.click(buttons[buttons.length - 1])

    await waitFor(() => expect(undo).toHaveBeenCalledWith(item.occurrence))
  })

  it('opens the edit form', async () => {
    asMember('admin')
    render(<RecentlyPosted />)

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))

    expect(await screen.findByText('edit form')).toBeTruthy()
  })

  it('shows why an undo was refused', async () => {
    asMember('admin')
    undo.mockRejectedValue(new Error('You can only undo entries you posted.'))
    render(<RecentlyPosted />)

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    const buttons = await screen.findAllByRole('button', { name: 'Undo' })
    fireEvent.click(buttons[buttons.length - 1])

    expect(
      await screen.findByText('You can only undo entries you posted.'),
    ).toBeTruthy()
  })

  it('hides Edit and Undo from a Contributor without the toggles', () => {
    asMember('contributor')
    render(<RecentlyPosted />)

    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
    expect(screen.getByText(/ask the admin/i)).toBeTruthy()
  })

  it("shows only what a Contributor's toggles allow", () => {
    asMember('contributor', { del: true })
    render(<RecentlyPosted />)

    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Undo' })).toBeTruthy()
  })
})
