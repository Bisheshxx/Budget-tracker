import { addDays } from '@budget/domain/lib/period'
import { formatRangeLabel } from '@budget/domain/utils/range.util'
import { fromCents } from '@budget/domain/lib/money'
import type {
  CurrentGoalWindow,
  Goal,
  GoalCadence,
} from '@budget/domain/types/goal.type'
import type { GoalTermsFormValues } from '#/features/goals/schema'

// Pure helpers for Goals (docs/adr/0015): no React, no I/O.

/** What can still be spent before the Reward is out of reach. Can go negative. */
export function leftBeforeRewardCents(goal: Goal): number {
  return goal.limitCents - goal.rewardCents - goal.spentCents
}

/** How far under the limit the spending came in, for the congratulation. */
export function spareCents(goal: Goal): number {
  return goal.limitCents - goal.spentCents
}

/** A window as an inclusive range: `windowEnd` is the next window's start. */
export function formatGoalWindow(window: {
  windowStart: string
  windowEnd: string
}): string {
  return formatRangeLabel({
    from: window.windowStart,
    to: addDays(window.windowEnd, -1),
  })
}

// How many of each window fit in the next larger one, and the message when the
// smaller one's limit adds up to more than the larger one's.
const FITS: ReadonlyArray<{
  small: GoalCadence
  large: GoalCadence
  times: number
  message: string
}> = [
  {
    small: 'monthly',
    large: 'half-yearly',
    times: 6,
    message: 'Your monthly goals add up to more than your half-yearly one.',
  },
  {
    small: 'half-yearly',
    large: 'yearly',
    times: 2,
    message: 'Your half-yearly goals add up to more than your yearly one.',
  },
  {
    small: 'monthly',
    large: 'yearly',
    times: 12,
    message: 'Your monthly goals add up to more than your yearly one.',
  },
]

/**
 * The ways the current goals would stop fitting together if `cadence` got
 * `limitCents`. Only pairs where both goals exist are checked. A warning, never
 * a rule: the user may have money coming from elsewhere, so the server accepts
 * goals that don't fit and so does the form.
 */
export function fitWarnings(
  current: readonly CurrentGoalWindow[],
  cadence: GoalCadence,
  limitCents: number,
): string[] {
  const limits = new Map<GoalCadence, number>()
  for (const window of current) {
    if (window.goal) limits.set(window.cadence, window.goal.limitCents)
  }
  limits.set(cadence, limitCents)

  return FITS.filter(
    ({ small, large }) => small === cadence || large === cadence,
  )
    .filter(({ small, large, times }) => {
      const smallLimit = limits.get(small)
      const largeLimit = limits.get(large)
      return (
        smallLimit !== undefined &&
        largeLimit !== undefined &&
        smallLimit * times > largeLimit
      )
    })
    .map(({ message }) => message)
}

/**
 * The newest goal of `cadence` from a window before `before`, for "Repeat last
 * goal". `history` is newest window first, as the API sends it.
 */
export function lastGoalOf(
  history: readonly Goal[],
  cadence: GoalCadence,
  before: string,
): Goal | null {
  return (
    history.find(
      (goal) => goal.cadence === cadence && goal.windowStart < before,
    ) ?? null
  )
}

/** A goal's terms as the form's (display-unit, string) values. */
export function goalToFormValues(goal: Goal): GoalTermsFormValues {
  return {
    limit: String(fromCents(goal.limitCents)),
    rewardName: goal.rewardName,
    rewardAmount: String(fromCents(goal.rewardCents)),
  }
}
