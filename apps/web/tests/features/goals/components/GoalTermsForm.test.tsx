// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { GoalTermsForm } from '#/features/goals/components/GoalTermsForm.tsx'

const WARNING = 'Your monthly goals add up to more than your yearly one.'

// Warns for any limit over $500 (50000 cents).
const checkFit = (limitCents: number) => (limitCents > 50000 ? [WARNING] : [])

function show(onSave = vi.fn(async () => {})) {
  render(
    <GoalTermsForm
      submitLabel="Set goal"
      checkFit={checkFit}
      onSave={onSave}
    />,
  )
  return onSave
}

function fill(limit: string) {
  fireEvent.change(screen.getByLabelText('Keep spending under'), {
    target: { value: limit },
  })
  fireEvent.change(screen.getByLabelText('Reward'), {
    target: { value: 'Beer' },
  })
  fireEvent.change(screen.getByLabelText('Reward costs'), {
    target: { value: '20' },
  })
}

afterEach(cleanup)

describe('GoalTermsForm', () => {
  it('saves straight away when the limit fits', async () => {
    const onSave = show()
    fill('400')

    fireEvent.click(screen.getByRole('button', { name: 'Set goal' }))

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({
        limit: 400,
        rewardName: 'Beer',
        rewardAmount: 20,
      }),
    )
  })

  it('warns before saving a limit that does not fit, and Save anyway saves it', async () => {
    const onSave = show()
    fill('900')

    fireEvent.click(screen.getByRole('button', { name: 'Set goal' }))
    expect(await screen.findByText(WARNING)).toBeTruthy()
    expect(onSave).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Save anyway' }))
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ limit: 900 }),
      ),
    )
  })

  it('drops the warning as soon as the values change', async () => {
    show()
    fill('900')
    fireEvent.click(screen.getByRole('button', { name: 'Set goal' }))
    expect(await screen.findByText(WARNING)).toBeTruthy()

    fireEvent.change(screen.getByLabelText('Keep spending under'), {
      target: { value: '400' },
    })

    await waitFor(() => expect(screen.queryByText(WARNING)).toBeNull())
    expect(screen.getByRole('button', { name: 'Set goal' })).toBeTruthy()
  })

  it('Change puts the user back on the limit', async () => {
    show()
    fill('900')
    fireEvent.click(screen.getByRole('button', { name: 'Set goal' }))

    fireEvent.click(await screen.findByRole('button', { name: 'Change' }))

    expect(screen.queryByText(WARNING)).toBeNull()
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByLabelText('Keep spending under'),
      ),
    )
  })
})
