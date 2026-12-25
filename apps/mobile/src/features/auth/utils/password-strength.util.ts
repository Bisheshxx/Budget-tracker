import { PASSWORD_MIN_LENGTH } from '@budget/ledger/auth/auth.constant'
import type { TokenName } from '@budget/tokens/palette'

interface PasswordStrength {
  /** How much of the bar is filled, 0 to 1. */
  share: number
  tone: Extract<TokenName, 'expense' | 'primary' | 'income'>
  text: string
}

/** Longer than this and a password needs nothing more. */
const STRONG_LENGTH = 12

/** What the bar under a new password shows as it is typed. */
export function passwordStrength(password: string): PasswordStrength {
  const { length } = password
  if (length === 0) {
    return {
      share: 0,
      tone: 'expense',
      text: `Use ${PASSWORD_MIN_LENGTH} or more characters.`,
    }
  }
  if (length < PASSWORD_MIN_LENGTH) {
    return {
      share: (length / PASSWORD_MIN_LENGTH) * 0.4,
      tone: 'expense',
      text: `Too short: ${PASSWORD_MIN_LENGTH - length} more to go.`,
    }
  }
  if (!/[^\p{L}\s]/u.test(password)) {
    return {
      share: 0.6,
      tone: 'primary',
      text: 'Okay. A number or symbol makes it stronger.',
    }
  }
  return length < STRONG_LENGTH
    ? { share: 0.85, tone: 'income', text: 'Good password.' }
    : { share: 1, tone: 'income', text: 'Strong password.' }
}
