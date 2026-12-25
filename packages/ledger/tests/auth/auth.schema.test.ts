import { describe, expect, it } from 'vitest'
import {
  credentialsSchema,
  emailLinkSearchSchema,
  newPasswordSchema,
  oauthCallbackSearchSchema,
  signUpSchema,
} from '#/auth/auth.schema.ts'

describe('credentialsSchema', () => {
  it('accepts a valid email and an 8+ char password', () => {
    const result = credentialsSchema.safeParse({
      email: 'a@b.com',
      password: 'secret123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects an email without "@" with a friendly message', () => {
    const result = credentialsSchema.safeParse({
      email: 'nope',
      password: 'secret123',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      const emailIssue = result.error.issues.find((i) => i.path[0] === 'email')
      expect(emailIssue?.message).toBe('Enter a valid email address')
    }
  })

  it('rejects a password shorter than 8 chars with a friendly message', () => {
    const result = credentialsSchema.safeParse({
      email: 'a@b.com',
      password: '1234567',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      const pwIssue = result.error.issues.find((i) => i.path[0] === 'password')
      expect(pwIssue?.message).toBe('Password must be at least 8 characters')
    }
  })

  it('reports both fields when both are invalid', () => {
    const result = credentialsSchema.safeParse({ email: 'nope', password: '1' })
    expect(result.success).toBe(false)
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path[0])
      expect(paths).toContain('email')
      expect(paths).toContain('password')
    }
  })
})

describe('newPasswordSchema', () => {
  it('accepts a matching 8+ char password', () => {
    expect(
      newPasswordSchema.safeParse({
        newPassword: 'long-enough',
        confirmPassword: 'long-enough',
      }).success,
    ).toBe(true)
  })

  it('reports a mismatch on the confirm field', () => {
    const result = newPasswordSchema.safeParse({
      newPassword: 'long-enough',
      confirmPassword: 'long-enougj',
    })
    expect(result.error?.issues).toEqual([
      expect.objectContaining({
        path: ['confirmPassword'],
        message: "Passwords don't match",
      }),
    ])
  })

  it('applies the 8-character rule to the new password', () => {
    const result = newPasswordSchema.safeParse({
      newPassword: 'short',
      confirmPassword: 'short',
    })
    expect(result.error?.issues[0].path).toEqual(['newPassword'])
  })
})

describe('emailLinkSearchSchema', () => {
  it('reads the userId and token of an emailed link', () => {
    expect(emailLinkSearchSchema.parse({ userId: 'u-1', token: 't' })).toEqual({
      userId: 'u-1',
      token: 't',
    })
  })

  it('turns missing or malformed values into empty strings', () => {
    expect(emailLinkSearchSchema.parse({ token: 42 })).toEqual({
      userId: '',
      token: '',
    })
  })
})

describe('oauthCallbackSearchSchema', () => {
  it('reads the code or the error of the Google redirect', () => {
    expect(oauthCallbackSearchSchema.parse({ code: 'c-1' })).toEqual({
      code: 'c-1',
    })
    expect(
      oauthCallbackSearchSchema.parse({ error: 'auth.external-login-failed' }),
    ).toEqual({ error: 'auth.external-login-failed' })
  })
})

describe('signUpSchema', () => {
  const account = { email: 'a@b.com', password: 'secret123' }

  it('takes a trimmed name with the credentials', () => {
    expect(signUpSchema.parse({ ...account, name: ' Alex ' }).name).toBe('Alex')
  })

  it('needs a name', () => {
    expect(signUpSchema.safeParse({ ...account, name: ' ' }).success).toBe(
      false,
    )
  })
})
