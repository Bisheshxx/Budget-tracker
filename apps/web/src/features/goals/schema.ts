import { z } from 'zod'
import { toCents } from '@budget/domain/lib/money'
import { GOAL_REWARD_NAME_MAX } from '#/features/goals/constants/goals.constant'

// Single source of truth for a Goal's terms: the goal form's resolver and
// GoalService's backstop, so the UI and the service never disagree. Mirrors the
// API's own rules (endpoints.md §16): a positive limit, a Reward of zero or
// more that stays under the limit, and a name of 1–80 characters. Amounts are
// in display units; the service converts them to integer cents.

const blankToUndefined = (v: unknown) => {
  if (v === null) return undefined
  if (typeof v === 'string' && v.trim() === '') return undefined
  return v
}

export const goalTermsSchema = z
  .object({
    limit: z.preprocess(
      blankToUndefined,
      z.coerce
        .number({ message: 'Enter a spending limit' })
        .positive('The limit must be more than 0'),
    ),
    rewardName: z
      .string()
      .trim()
      .min(1, 'Name your reward')
      .max(GOAL_REWARD_NAME_MAX, 'That name is too long'),
    rewardAmount: z.preprocess(
      blankToUndefined,
      z.coerce
        .number({ message: 'Enter what the reward costs' })
        .min(0, "The reward can't be negative"),
    ),
  })
  // Compared in cents, as the API does.
  .refine((v) => toCents(v.rewardAmount) < toCents(v.limit), {
    message: 'The reward must cost less than the limit',
    path: ['rewardAmount'],
  })

export type GoalTermsInput = z.infer<typeof goalTermsSchema>
// Pre-coercion shape the form binds to (inputs start as strings).
export type GoalTermsFormValues = z.input<typeof goalTermsSchema>
