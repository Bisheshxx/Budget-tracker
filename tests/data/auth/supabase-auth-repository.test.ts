import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Session } from '@supabase/supabase-js'

// Mock the supabase client module so the repository never touches real env
// vars or the network. vi.hoisted keeps `auth` available inside the hoisted
// vi.mock factory.
const { auth } = vi.hoisted(() => ({
  auth: {
    signUp: vi.fn(),
    resend: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    exchangeCodeForSession: vi.fn(),
    signInWithPassword: vi.fn(),
    signInWithOAuth: vi.fn(),
    signOut: vi.fn(),
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
  },
}))

vi.mock('#/lib/supabase.ts', () => ({ supabase: { auth } }))

const { SupabaseAuthRepository } =
  await import('#/data/auth/supabase-auth-repository.ts')

// Minimal Supabase session — only the fields toAuthSession reads.
function fakeSession(
  user: { id: string; email?: string | null } = { id: 'u1', email: 'a@b.com' },
): Session {
  return { user } as unknown as Session
}

const creds = { email: 'a@b.com', password: 'secret123' }
const signUpInput = { ...creds, timeZone: 'Pacific/Auckland' }
const oauth = {
  redirectTo: 'http://localhost:3000/auth/callback',
  timeZone: 'Pacific/Auckland',
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('SupabaseAuthRepository', () => {
  it('translates a Supabase auth failure into a DataError', async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: {
        name: 'AuthApiError',
        status: 400,
        code: 'invalid_credentials',
        message: 'Invalid login credentials',
      },
    })
    const repo = new SupabaseAuthRepository()

    await expect(repo.signIn(creds)).rejects.toMatchObject({
      name: 'DataError',
      code: 'unauthenticated',
      message: 'Invalid login credentials',
    })
  })

  describe('signUp', () => {
    it('creates the account with the credentials only, and never signs in', async () => {
      auth.signUp.mockResolvedValue({
        data: { session: fakeSession() },
        error: null,
      })
      const repo = new SupabaseAuthRepository()

      await expect(repo.signUp(signUpInput)).resolves.toBeUndefined()
      // The time zone is the API's; Supabase's signup trigger ignores it.
      expect(auth.signUp).toHaveBeenCalledWith(creds)
    })

    it('throws the Supabase error', async () => {
      auth.signUp.mockResolvedValue({
        data: { session: null },
        error: new Error('email already registered'),
      })
      const repo = new SupabaseAuthRepository()

      await expect(repo.signUp(signUpInput)).rejects.toThrow(
        'email already registered',
      )
    })
  })

  describe('email-token flows', () => {
    it('resends the signup confirmation through Supabase', async () => {
      auth.resend.mockResolvedValue({ data: {}, error: null })

      await new SupabaseAuthRepository().resendConfirmation('a@b.com')

      expect(auth.resend).toHaveBeenCalledWith({
        type: 'signup',
        email: 'a@b.com',
      })
    })

    it('sends the reset email through Supabase', async () => {
      auth.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null })

      await new SupabaseAuthRepository().requestPasswordReset('a@b.com')

      expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('a@b.com')
    })

    it("refuses the API's token flows with a DataError", async () => {
      const repo = new SupabaseAuthRepository()

      await expect(
        repo.confirmEmail({ userId: 'u1', token: 't' }),
      ).rejects.toMatchObject({ name: 'DataError', code: 'unknown' })
      await expect(
        repo.resetPassword({ userId: 'u1', token: 't', newPassword: 'x' }),
      ).rejects.toMatchObject({ name: 'DataError', code: 'unknown' })
    })
  })

  describe('exchangeOAuthCode', () => {
    it('exchanges the code for a session', async () => {
      auth.exchangeCodeForSession.mockResolvedValue({
        data: { session: fakeSession() },
        error: null,
      })

      await expect(
        new SupabaseAuthRepository().exchangeOAuthCode('code-1'),
      ).resolves.toEqual({ user: { id: 'u1', email: 'a@b.com' } })
      expect(auth.exchangeCodeForSession).toHaveBeenCalledWith('code-1')
    })
  })

  describe('signIn', () => {
    it('maps the returned session to an AuthSession', async () => {
      auth.signInWithPassword.mockResolvedValue({
        data: { session: fakeSession() },
        error: null,
      })
      const repo = new SupabaseAuthRepository()

      await expect(repo.signIn(creds)).resolves.toEqual({
        user: { id: 'u1', email: 'a@b.com' },
      })
      expect(auth.signInWithPassword).toHaveBeenCalledWith(creds)
    })

    it('throws when sign in succeeds but no session is returned', async () => {
      auth.signInWithPassword.mockResolvedValue({
        data: { session: null },
        error: null,
      })
      const repo = new SupabaseAuthRepository()

      await expect(repo.signIn(creds)).rejects.toThrow(
        'Sign in succeeded but no session returned',
      )
    })

    it('throws the Supabase error', async () => {
      auth.signInWithPassword.mockResolvedValue({
        data: { session: null },
        error: new Error('invalid login credentials'),
      })
      const repo = new SupabaseAuthRepository()

      await expect(repo.signIn(creds)).rejects.toThrow(
        'invalid login credentials',
      )
    })
  })

  describe('signInWithOAuth', () => {
    it('passes the provider and redirect through to Supabase', async () => {
      auth.signInWithOAuth.mockResolvedValue({
        data: { provider: 'google', url: 'https://accounts.google.com/...' },
        error: null,
      })
      const repo = new SupabaseAuthRepository()

      await expect(
        repo.signInWithOAuth('google', oauth),
      ).resolves.toBeUndefined()
      expect(auth.signInWithOAuth).toHaveBeenCalledWith({
        provider: 'google',
        options: { redirectTo: 'http://localhost:3000/auth/callback' },
      })
    })

    it('throws the Supabase error', async () => {
      auth.signInWithOAuth.mockResolvedValue({
        data: { provider: null, url: null },
        error: new Error('provider not enabled'),
      })
      const repo = new SupabaseAuthRepository()

      await expect(repo.signInWithOAuth('google', oauth)).rejects.toThrow(
        'provider not enabled',
      )
    })
  })

  describe('signOut', () => {
    it('resolves when Supabase reports no error', async () => {
      auth.signOut.mockResolvedValue({ error: null })
      const repo = new SupabaseAuthRepository()

      await expect(repo.signOut()).resolves.toBeUndefined()
    })

    it('throws the Supabase error', async () => {
      auth.signOut.mockResolvedValue({ error: new Error('signout failed') })
      const repo = new SupabaseAuthRepository()

      await expect(repo.signOut()).rejects.toThrow('signout failed')
    })
  })

  describe('getSession', () => {
    it('maps the current session', async () => {
      auth.getSession.mockResolvedValue({
        data: { session: fakeSession() },
        error: null,
      })
      const repo = new SupabaseAuthRepository()

      await expect(repo.getSession()).resolves.toEqual({
        user: { id: 'u1', email: 'a@b.com' },
      })
    })

    it('returns null when there is no session', async () => {
      auth.getSession.mockResolvedValue({
        data: { session: null },
        error: null,
      })
      const repo = new SupabaseAuthRepository()

      await expect(repo.getSession()).resolves.toBeNull()
    })

    it('throws the Supabase error', async () => {
      auth.getSession.mockResolvedValue({
        data: { session: null },
        error: new Error('getSession failed'),
      })
      const repo = new SupabaseAuthRepository()

      await expect(repo.getSession()).rejects.toThrow('getSession failed')
    })
  })

  describe('onAuthStateChange', () => {
    it('forwards a mapped session to the callback and returns an unsubscribe fn', () => {
      const unsubscribe = vi.fn()
      let captured: ((event: string, session: Session | null) => void) | null =
        null
      auth.onAuthStateChange.mockImplementation((cb: typeof captured) => {
        captured = cb
        return { data: { subscription: { unsubscribe } } }
      })
      const repo = new SupabaseAuthRepository()

      const received: Array<unknown> = []
      const teardown = repo.onAuthStateChange((s) => received.push(s))

      // Simulate Supabase emitting a sign-in event.
      captured!('SIGNED_IN', fakeSession())
      expect(received).toEqual([{ user: { id: 'u1', email: 'a@b.com' } }])

      // Simulate a sign-out (null session).
      captured!('SIGNED_OUT', null)
      expect(received[1]).toBeNull()

      teardown()
      expect(unsubscribe).toHaveBeenCalledOnce()
    })
  })
})
