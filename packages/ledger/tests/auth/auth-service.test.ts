import { describe, expect, it, vi } from 'vitest'
import { AuthService } from '#/auth/auth-service.ts'
import type {
  AuthSession,
  Credentials,
  SignUpInput,
} from '@budget/domain/types/auth.type'
import type { IAuthRepository } from '@budget/api/auth/IAuthRepository'

const session: AuthSession = {
  user: { id: 'user-1', email: 'a@b.com' },
}

// Minimal in-memory fake — the whole point of ADR 0001's repository pattern.
function makeFakeRepo(overrides: Partial<IAuthRepository> = {}) {
  const unsubscribe = vi.fn()
  return {
    signUp: vi.fn(async (_input: SignUpInput) => {}),
    confirmEmail: vi.fn(async () => session),
    resendConfirmation: vi.fn(async (_email: string) => {}),
    signIn: vi.fn(async (_c: Credentials) => session),
    requestPasswordReset: vi.fn(async (_email: string) => {}),
    resetPassword: vi.fn(async () => {}),
    signInWithOAuth: vi.fn(async () => {}),
    exchangeOAuthCode: vi.fn(
      async (_code: string, _verifier?: string) => session,
    ),
    signOut: vi.fn(async () => {}),
    getSession: vi.fn(async () => session),
    onAuthStateChange: vi.fn(() => unsubscribe),
    ...overrides,
  } satisfies IAuthRepository
}

const valid: Credentials = { email: 'a@b.com', password: 'secret123' }
const signUpInput: SignUpInput = { ...valid, timeZone: 'Pacific/Auckland' }

describe('AuthService', () => {
  describe('validation', () => {
    it('rejects an email without "@" and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      await expect(
        service.signIn({ email: 'nope', password: 'secret123' }),
      ).rejects.toThrow('Enter a valid email address')
      expect(repo.signIn).not.toHaveBeenCalled()
    })

    it('rejects a password shorter than 8 chars and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      await expect(
        service.signUp({ ...signUpInput, password: '1234567' }),
      ).rejects.toThrow('Password must be at least 8 characters')
      expect(repo.signUp).not.toHaveBeenCalled()
    })
  })

  describe('delegation', () => {
    it('signIn passes valid credentials through and returns the repo session', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      await expect(service.signIn(valid)).resolves.toEqual(session)
      expect(repo.signIn).toHaveBeenCalledWith(valid)
    })

    it('signUp passes valid credentials and the time zone through; never signs in', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      await expect(service.signUp(signUpInput)).resolves.toBeUndefined()
      expect(repo.signUp).toHaveBeenCalledWith(signUpInput)
    })

    it('signOut / getSession delegate without validation', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      await service.signOut()
      expect(repo.signOut).toHaveBeenCalledOnce()

      await expect(service.getSession()).resolves.toEqual(session)
      expect(repo.getSession).toHaveBeenCalledOnce()
    })

    it('signInWithOAuth delegates provider and redirect without validation', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      const options = {
        redirectTo: 'http://localhost:3000/auth/callback',
        timeZone: 'Pacific/Auckland',
      }
      await service.signInWithOAuth('google', options)
      expect(repo.signInWithOAuth).toHaveBeenCalledWith('google', options)
    })

    it('onAuthStateChange returns the repo unsubscribe fn', () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)
      const cb = vi.fn()

      const unsubscribe = service.onAuthStateChange(cb)
      expect(repo.onAuthStateChange).toHaveBeenCalledWith(cb)
      expect(typeof unsubscribe).toBe('function')
    })
  })

  describe('email and Google flows', () => {
    const link = { userId: 'user-1', token: 'tok' }

    it('confirms an email link and returns the new session', async () => {
      const repo = makeFakeRepo()
      await expect(new AuthService(repo).confirmEmail(link)).resolves.toEqual(
        session,
      )
      expect(repo.confirmEmail).toHaveBeenCalledWith(link)
    })

    it('rejects an incomplete link without calling the API', async () => {
      const repo = makeFakeRepo()
      await expect(
        new AuthService(repo).confirmEmail({ userId: 'user-1', token: '' }),
      ).rejects.toThrow('This link is incomplete')
      expect(repo.confirmEmail).not.toHaveBeenCalled()
    })

    it('validates the email for resend and forgot-password', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      await service.resendConfirmation('a@b.com')
      await service.requestPasswordReset('a@b.com')
      await expect(service.requestPasswordReset('nope')).rejects.toThrow(
        'Enter a valid email address',
      )

      expect(repo.resendConfirmation).toHaveBeenCalledWith('a@b.com')
      expect(repo.requestPasswordReset).toHaveBeenCalledOnce()
    })

    it('applies the password rule to a reset', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      await expect(
        service.resetPassword({ ...link, newPassword: 'short' }),
      ).rejects.toThrow('Password must be at least 8 characters')
      await service.resetPassword({ ...link, newPassword: 'long-enough' })

      expect(repo.resetPassword).toHaveBeenCalledOnce()
      expect(repo.resetPassword).toHaveBeenCalledWith({
        ...link,
        newPassword: 'long-enough',
      })
    })

    it('exchanges a Google code, refusing an empty one', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      await expect(service.exchangeOAuthCode('')).rejects.toThrow()
      await expect(service.exchangeOAuthCode('code-1')).resolves.toEqual(
        session,
      )
      expect(repo.exchangeOAuthCode).toHaveBeenCalledExactlyOnceWith(
        'code-1',
        undefined,
      )
    })

    it('passes the PKCE verifier through with the code', async () => {
      const repo = makeFakeRepo()
      const service = new AuthService(repo)

      await service.exchangeOAuthCode('code-1', 'verifier-1')
      expect(repo.exchangeOAuthCode).toHaveBeenCalledExactlyOnceWith(
        'code-1',
        'verifier-1',
      )
    })
  })
})
