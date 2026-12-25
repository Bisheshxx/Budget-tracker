import {
  formatGoalWindow,
  leftBeforeRewardCents,
  spareCents,
} from '@budget/ledger/goals/goal.util'
import { GOAL_CADENCE_LABELS } from '@budget/ledger/goals/goals.constant'
import { formatMoney, fromCents } from '@budget/domain/lib/money'
import type { Goal, GoalStatus } from '@budget/domain/types/goal.type'
import type { QuickAddFormValues } from '@budget/domain/schemas/transaction.schema'

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  active: 'Active',
  met: 'Met',
  missed: 'Missed',
}

/** How far along the limit the spending is, 0 and up (over 1 is past it). */
export function goalProgress(goal: Goal): number {
  return goal.limitCents === 0 ? 0 : goal.spentCents / goal.limitCents
}

/** What is left before the Reward is out of reach, or how far past it is. */
export function goalStanding(goal: Goal): { text: string; over: boolean } {
  const left = leftBeforeRewardCents(goal)
  return left >= 0
    ? {
        text: `${formatMoney(left, goal.currency)} left before ${goal.rewardName} is out of reach.`,
        over: false,
      }
    : {
        text: `${formatMoney(-left, goal.currency)} over what leaves room for ${goal.rewardName}.`,
        over: true,
      }
}

/** A past goal's heading, e.g. "Monthly · 1 Nov 2026 – 30 Nov 2026". */
export function goalHeading(goal: Goal): string {
  return `${GOAL_CADENCE_LABELS[goal.cadence]} · ${formatGoalWindow(goal)}`
}

/** The congratulation for a goal that was met. */
export function celebrationText(goal: Goal): string {
  const money = (cents: number) => formatMoney(cents, goal.currency)
  return `You kept your ${goal.cadence} spending under ${money(goal.limitCents)}, with ${money(spareCents(goal))} to spare for ${goal.rewardName} (${money(goal.rewardCents)}).`
}

/** The reward as the entry form's starting values. */
export function rewardExpenseDefaults(goal: Goal): Partial<QuickAddFormValues> {
  return {
    amount: String(fromCents(goal.rewardCents)),
    type: 'expense',
    note: goal.rewardName,
  }
}
