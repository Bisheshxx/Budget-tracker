// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { createQueryHarness } from '../../../helpers/query-client.ts'
import { goal } from '../../../helpers/goal.ts'
import { useUiStore } from '#/shared/stores/ui-store.ts'
import type { Goal } from '@budget/domain/types/goal.type'

const { listPendingCelebrations, markCelebrated } = vi.hoisted(() => ({
  listPendingCelebrations: vi.fn(),
  markCelebrated: vi.fn(async () => {}),
}))

vi.mock('#/features/goals', () => ({
  goalService: { listPendingCelebrations, markCelebrated },
}))
vi.mock('@budget/ledger/profile/use-profile', () => ({
  useProfile: () => ({ profile: { id: 'profile-1' } }),
}))
// The prefilled form is the ordinary transaction form; here it only needs to
// say which goal it is for and to finish.
vi.mock('#/features/goals/components/RewardExpenseForm', () => ({
  RewardExpenseForm: (props: { goal: Goal; onDone: () => void }) => (
    <button onClick={props.onDone}>Save {props.goal.rewardName}</button>
  ),
}))

const { GoalCelebration } =
  await import('#/features/goals/components/GoalCelebration.tsx')

const monthly = goal({ id: 'goal-m' })
const yearly = goal({
  id: 'goal-y',
  cadence: 'yearly',
  limitCents: 900000,
  rewardName: 'Headphones',
  rewardCents: 15000,
  spentCents: 700000,
})

function show() {
  const { wrapper } = createQueryHarness()
  return render(<GoalCelebration />, { wrapper })
}

beforeEach(() => {
  useUiStore.setState({ activeDialog: null })
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('GoalCelebration', () => {
  it('shows nothing when no goal is waiting to be celebrated', async () => {
    listPendingCelebrations.mockResolvedValue([])

    show()

    await waitFor(() => expect(listPendingCelebrations).toHaveBeenCalled())
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('lists every pending goal in one dialog', async () => {
    listPendingCelebrations.mockResolvedValue([monthly, yearly])

    show()

    const dialog = await screen.findByRole('dialog')
    expect(dialog.textContent).toMatch(/You met your goals!/)
    expect(dialog.textContent).toMatch(
      /monthly spending under NZ\$600\.00, with NZ\$60\.00 to spare for Beer \(NZ\$20\.00\)/,
    )
    expect(dialog.textContent).toMatch(/yearly spending under NZ\$9,000\.00/)
    expect(
      screen.getAllByRole('button', { name: 'Add reward expense' }),
    ).toHaveLength(2)
  })

  it('stamps every goal shown when closed, and goes away', async () => {
    listPendingCelebrations.mockResolvedValueOnce([monthly, yearly])
    listPendingCelebrations.mockResolvedValue([])

    show()
    fireEvent.click(await screen.findByRole('button', { name: 'Nice!' }))

    await waitFor(() =>
      expect(markCelebrated).toHaveBeenCalledWith(['goal-m', 'goal-y']),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('stamps them when dismissed another way, too', async () => {
    listPendingCelebrations.mockResolvedValueOnce([monthly])
    listPendingCelebrations.mockResolvedValue([])

    show()
    fireEvent.keyDown(await screen.findByRole('dialog'), { key: 'Escape' })

    await waitFor(() => expect(markCelebrated).toHaveBeenCalledWith(['goal-m']))
  })

  it('adds a reward without dismissing, then comes back', async () => {
    listPendingCelebrations.mockResolvedValue([monthly])

    show()
    fireEvent.click(
      await screen.findByRole('button', { name: 'Add reward expense' }),
    )
    fireEvent.click(await screen.findByRole('button', { name: 'Save Beer' }))

    expect(await screen.findByRole('button', { name: 'Nice!' })).toBeTruthy()
    expect(screen.getByText('Added to your personal ledger.')).toBeTruthy()
    // The button stays: nothing tracks whether the reward was bought.
    expect(
      screen.getByRole('button', { name: 'Add reward expense' }),
    ).toBeTruthy()
    expect(markCelebrated).not.toHaveBeenCalled()
  })

  it('says nothing was added when the reward form is dismissed', async () => {
    listPendingCelebrations.mockResolvedValue([monthly])

    show()
    fireEvent.click(
      await screen.findByRole('button', { name: 'Add reward expense' }),
    )
    fireEvent.keyDown(await screen.findByRole('dialog'), { key: 'Escape' })

    expect(await screen.findByRole('button', { name: 'Nice!' })).toBeTruthy()
    expect(screen.queryByText('Added to your personal ledger.')).toBeNull()
    expect(markCelebrated).not.toHaveBeenCalled()
  })

  it("doesn't cover a dialog the user already has open", async () => {
    useUiStore.setState({ activeDialog: 'quickAdd' })
    listPendingCelebrations.mockResolvedValue([monthly])

    show()

    await waitFor(() => expect(listPendingCelebrations).toHaveBeenCalled())
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
