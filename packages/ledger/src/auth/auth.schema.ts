import { z } from 'zod'
import { PASSWORD_MIN_LENGTH } from './auth.constant'

// Single source of truth for auth input validation. Used by the auth forms
// (via @hookform/resolvers' zodResolver) AND by AuthService as a backstop, so
// the rules can never drift between UI and service. The API enforces the same
// password rule.

const email = z.email('Enter a valid email address')
const password = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
  )

export const credentialsSchema = z.object({ email, password })

export type CredentialsInput = z.infer<typeof credentialsSchema>

// Signing up where the name is asked for at once (the mobile app); it becomes
// the display name in Onboarding.
export const signUpSchema = credentialsSchema.extend({
  name: z
    .string()
    .trim()
    .min(1, 'Tell us your name.')
    .max(80, 'Name is too long'),
})

export type SignUpFormInput = z.infer<typeof signUpSchema>

export const emailSchema = z.object({ email })

export type EmailInput = z.infer<typeof emailSchema>

export const newPasswordSchema = z
  .object({ newPassword: password, confirmPassword: z.string() })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

export type NewPasswordInput = z.infer<typeof newPasswordSchema>

// The `?userId=&token=` of an emailed confirm or reset link. Missing or
// malformed values become '' so the page can say the link is incomplete.
export const emailLinkSearchSchema = z.object({
  userId: z.string().catch(''),
  token: z.string().catch(''),
})

export const emailLinkSchema = z.object({
  userId: z.string().min(1, 'This link is incomplete'),
  token: z.string().min(1, 'This link is incomplete'),
})

// Where Google sends the browser back: `?code=` on success, `?error=` (a
// dotted API code) on failure.
export const oauthCallbackSearchSchema = z.object({
  code: z.string().optional().catch(undefined),
  error: z.string().optional().catch(undefined),
})

export type OAuthCallbackSearch = z.infer<typeof oauthCallbackSearchSchema>
