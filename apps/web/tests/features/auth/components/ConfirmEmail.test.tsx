// @vitest-environment jsdom
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { navigate } from '../../../helpers/router.tsx'

const { confirmEmail } = vi.hoisted(() => ({ confirmEmail: vi.fn() }))

vi.mock(
  '@tanstack/react-router',
  async () => (await import('../../../helpers/router.tsx')).routerMock,
)
vi.mock('#/features/auth/contexts/auth-context', () => ({
  useAuth: () => ({ confirmEmail }),
}))

const { ConfirmEmail } =
  await import('#/features/auth/components/ConfirmEmail.tsx')

beforeEach(() => {
  window.history.replaceState(null, '', '/confirm-email?userId=u-1&token=tok')
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('ConfirmEmail', () => {
  it('confirms once, even under StrictMode, and signs the user into the app', async () => {
    confirmEmail.mockResolvedValue({ user: { id: 'u-1', email: null } })

    render(
      <StrictMode>
        <ConfirmEmail userId="u-1" token="tok" />
      </StrictMode>,
    )

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith({
        to: '/dashboard',
        replace: true,
      }),
    )
    expect(confirmEmail).toHaveBeenCalledExactlyOnceWith({
      userId: 'u-1',
      token: 'tok',
    })
    expect(window.location.search).toBe('')
  })

  it('shows the API message when the link is invalid or expired', async () => {
    confirmEmail.mockRejectedValue(
      new Error('That confirmation link is invalid or has expired.'),
    )

    render(<ConfirmEmail userId="u-1" token="tok" />)

    expect(
      await screen.findByText(
        'That confirmation link is invalid or has expired.',
      ),
    ).toBeTruthy()
    expect(screen.getByRole('link', { name: /log in/i })).toBeTruthy()
  })

  it('says the link is incomplete, without calling the API', () => {
    render(<ConfirmEmail userId="" token="tok" />)

    expect(screen.getByText(/link is incomplete/i)).toBeTruthy()
    expect(confirmEmail).not.toHaveBeenCalled()
  })
})
