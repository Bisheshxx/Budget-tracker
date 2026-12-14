// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

const { resendConfirmation } = vi.hoisted(() => ({
  resendConfirmation: vi.fn(),
}))

vi.mock('#/features/auth/contexts/auth-context', () => ({
  useAuth: () => ({ resendConfirmation }),
}))

const { CheckEmailNotice } =
  await import('#/features/auth/components/CheckEmailNotice.tsx')

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('CheckEmailNotice', () => {
  it('names the address and resends the confirmation on request', async () => {
    resendConfirmation.mockResolvedValue(undefined)
    render(<CheckEmailNotice email="sam@example.com" />)

    expect(screen.getByText('sam@example.com')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /resend email/i }))

    expect(await screen.findByText(/sent again/i)).toBeTruthy()
    expect(resendConfirmation).toHaveBeenCalledWith('sam@example.com')
  })

  it('shows why a resend failed', async () => {
    resendConfirmation.mockRejectedValue(new Error('Too many attempts.'))
    render(<CheckEmailNotice email="sam@example.com" />)

    fireEvent.click(screen.getByRole('button', { name: /resend email/i }))

    expect(await screen.findByText('Too many attempts.')).toBeTruthy()
  })
})
