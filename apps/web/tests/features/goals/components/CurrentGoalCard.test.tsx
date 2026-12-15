// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { createQueryHarness } from '../../../helpers/query-client.ts'
import { currentWindow, goal } from '../../../helpers/goal.ts'
import { DataError } from '@budget/api/data-error'

const { create, update } = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
}))

vi.mock('#/features/goals', () => ({
  goalService: { create, update, remove: vi.fn() },
}))

const { CurrentGoalCard } =
  await import('#/features/goals/components/CurrentGoalCard.tsx')

const empty = currentWindow('yearly', null)

function show(window = empty) {
  const { wrapper } = createQueryHarness()
  render(
    <CurrentGoalCard
      window={window}
      allWindows={[window]}
      history={[]}
      onAddReward={vi.fn()}
    />,
    { wrapper },
  )
}

function fill() {
  fireEvent.change(screen.getByLabelText('Keep spending under'), {
    target: { value: '9000' },
  })
  fireEvent.change(screen.getByLabelText('Reward'), {
    target: { value: 'Trip' },
  })
  fireEvent.change(screen.getByLabelText('Reward costs'), {
    target: { value: '400' },
  })
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('CurrentGoalCard', () => {
  it('explains a goal set in another tab, on the card itself', async () => {
    create.mockRejectedValue(
      new DataError('conflict', 'Conflict', { reason: 'goal.already-exists' }),
    )
    show()
    fill()

    fireEvent.click(screen.getByRole('button', { name: 'Set goal' }))

    const notice = await screen.findByRole('status')
    expect(notice.textContent).toMatch(
      /already set for this window somewhere else/,
    )
  })

  it('explains a goal deleted elsewhere while it was being edited', async () => {
    update.mockRejectedValue(new DataError('not-found', 'Gone'))
    show({ ...empty, goal: goal({ cadence: 'yearly', limitCents: 900000 }) })

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toMatch(
        /deleted somewhere else/,
      ),
    )
  })

  it('shows no notice for other failures', async () => {
    create.mockRejectedValue(new DataError('network', 'Offline'))
    show()
    fill()

    fireEvent.click(screen.getByRole('button', { name: 'Set goal' }))

    expect(await screen.findByText('Offline')).toBeTruthy()
    expect(screen.queryByRole('status')).toBeNull()
  })
})
