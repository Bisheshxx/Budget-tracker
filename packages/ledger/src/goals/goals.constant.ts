import type { GoalCadence } from '@budget/domain/types/goal.type'

export const GOAL_CADENCE_LABELS: Record<GoalCadence, string> = {
  monthly: 'Monthly',
  'half-yearly': 'Half-yearly',
  yearly: 'Yearly',
}

/** The API's limit on a Reward's name. */
export const GOAL_REWARD_NAME_MAX = 80

/** The API takes at most this many ids per "celebrated" call. */
export const GOAL_CELEBRATION_BATCH = 20
