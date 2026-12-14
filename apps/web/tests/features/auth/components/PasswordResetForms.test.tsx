// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'

const { requestPasswordReset, resetPassword } = vi.hoisted(() => ({
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
}))

vi.mock(
  '@tanstack/react-router',
  async () => (await import('../../../helpers/router.tsx')).routerMock,
)
vi.mock('#/features/auth/contexts/auth-context', () => ({
  useAuth: () => ({ requestPasswordReset, resetPassword }),
}))

const { ForgotPasswordForm } =
  await import('#/features/auth/components/ForgotPasswordForm.tsx')
const { ResetPasswordForm } =
  await import('#/features/auth/components/ResetPasswordForm.tsx')

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

function type(label: RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

describe('ForgotPasswordForm', () => {
  it('requests a reset link and says so without revealing whether the account exists', async () => {
    requestPasswordReset.mockResolvedValue(undefined)
    render(<ForgotPasswordForm />)

    type(/email/i, 'sam@example.com')
    fireEvent.click(screen.getByRole('button', { name: /send reset link/i }))

    expect(await screen.findByText(/if there's an account for/i)).toBeTruthy()
    expect(requestPasswordReset).toHaveBeenCalledWith('sam@example.com')
  })
})

describe('ResetPasswordForm', () => {
  it('sets the new password and points to log in', async () => {
    resetPassword.mockResolvedValue(undefined)
    render(<ResetPasswordForm userId="u-1" token="tok" />)

    type(/^new password/i, 'long-enough')
    type(/confirm new password/i, 'long-enough')
    fireEvent.click(screen.getByRole('button', { name: /change password/i }))

    expect(
      await screen.findByText(/your password has been changed/i),
    ).toBeTruthy()
    expect(resetPassword).toHaveBeenCalledWith({
      userId: 'u-1',
      token: 'tok',
      newPassword: 'long-enough',
    })
    expect(screen.getByRole('link', { name: /log in/i })).toBeTruthy()
  })

  it('catches a mismatched confirmation before calling the API', async () => {
    render(<ResetPasswordForm userId="u-1" token="tok" />)

    type(/^new password/i, 'long-enough')
    type(/confirm new password/i, 'different-one')
    fireEvent.click(screen.getByRole('button', { name: /change password/i }))

    expect(await screen.findByText("Passwords don't match")).toBeTruthy()
    expect(resetPassword).not.toHaveBeenCalled()
  })

  it('shows the API message for an expired link', async () => {
    resetPassword.mockRejectedValue(new Error('That reset link has expired.'))
    render(<ResetPasswordForm userId="u-1" token="tok" />)

    type(/^new password/i, 'long-enough')
    type(/confirm new password/i, 'long-enough')
    fireEvent.click(screen.getByRole('button', { name: /change password/i }))

    await waitFor(() =>
      expect(screen.getByText('That reset link has expired.')).toBeTruthy(),
    )
    expect(screen.getByRole('link', { name: /get a new one/i })).toBeTruthy()
  })

  it('says an incomplete link is incomplete', () => {
    render(<ResetPasswordForm userId="u-1" token="" />)

    expect(screen.getByText(/reset link is incomplete/i)).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: /change password/i }),
    ).toBeNull()
  })
})
