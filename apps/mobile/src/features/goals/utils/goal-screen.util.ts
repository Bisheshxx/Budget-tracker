import { addDays } from '@budget/domain/lib/period'
import { fromCents } from '@budget/domain/lib/money'
import {
  formatGoalWindow,
  leftBeforeRewardCents,
  spareCents,
} from '@budget/ledger/goals/goal.util'
import { GOAL_CADENCE_LABELS } from '@budget/ledger/goals/goals.constant'
import type { TokenName } from '@budget/tokens/palette'
import type {
  CurrentGoalWindow,
  Goal,
  GoalCadence,
  GoalStatus,
} from '@budget/domain/types/goal.type'
import type { GoalTermsFormValues } from '@budget/ledger/goals/goals.schema'
import type { QuickAddFormValues } from '@budget/domain/schemas/transaction.schema'
import type { IconName } from '@/shared/constants/icon-paths.constant'
import { typedCents } from '@/shared/utils/amount-text.util'
import { shortDate } from '@/shared/utils/date-text.util'
import { money } from '@/shared/utils/money-text.util'

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  active: 'Active',
  met: 'Met',
  missed: 'Missed',
}

/** How each window's goal is drawn, so the three are easy to tell apart. */
export const GOAL_LOOK: Record<
  GoalCadence,
  { icon: IconName; tone: TokenName }
> = {
  monthly: { icon: 'calendar', tone: 'category-blue' },
  'half-yearly': { icon: 'target', tone: 'category-lavender' },
  yearly: { icon: 'gift', tone: 'category-teal' },
}

/** A window and its last day, e.g. "Monthly · until Dec 31". */
export function windowLine(
  window: Pick<CurrentGoalWindow, 'cadence' | 'windowEnd'>,
  locale?: string,
): string {
  const until = shortDate(addDays(window.windowEnd, -1), locale)
  return `${GOAL_CADENCE_LABELS[window.cadence]} · until ${until}`
}

/** A goal's figures as the cards and the sheet show them. */
export function goalView(goal: Goal) {
  const left = leftBeforeRewardCents(goal)
  const over = left < 0
  const progress = goal.limitCents === 0 ? 0 : goal.spentCents / goal.limitCents
  const amount = (cents: number) => money(cents, goal.currency)
  return {
    progress,
    percent: `${Math.round(progress * 100)}%`,
    spentLine: `${amount(goal.spentCents)} of ${amount(goal.limitCents)}`,
    over,
    status: over
      ? `${amount(-left)} past what leaves room for the reward`
      : `${amount(left)} left before the reward is out of reach`,
    facts: [
      { label: 'Spent', value: amount(goal.spentCents) },
      { label: 'Limit', value: amount(goal.limitCents) },
      { label: 'Reward costs', value: amount(goal.rewardCents) },
      { label: 'Left to spend', value: amount(Math.max(0, left)) },
    ],
  }
}

/** The goal card on Home: the first current goal, or a nudge to set one. */
export function homeGoal(windows: readonly CurrentGoalWindow[]) {
  const goal = windows.find((window) => window.goal)?.goal
  if (!goal) {
    return {
      cadence: 'half-yearly' as const,
      title: 'Set a goal',
      line: 'Track progress toward something you want',
      progress: 0,
    }
  }
  const { spentLine, percent, progress } = goalView(goal)
  return {
    cadence: goal.cadence,
    title: goal.rewardName,
    line: `${spentLine} · ${percent}`,
    progress,
  }
}

/** The rewards still within reach, against all of them. */
export function rewardsInReach(windows: readonly CurrentGoalWindow[]) {
  const goals = windows.flatMap((window) => window.goal ?? [])
  const sum = (list: readonly Goal[]) =>
    list.reduce((total, goal) => total + goal.rewardCents, 0)
  return {
    count: goals.length,
    totalCents: sum(goals),
    inReachCents: sum(goals.filter((goal) => leftBeforeRewardCents(goal) >= 0)),
    currency: goals[0]?.currency ?? 'USD',
  }
}

/** What the goal being typed asks for, in a sentence. */
export function goalPreview(
  values: Pick<GoalTermsFormValues, 'limit' | 'rewardName' | 'rewardAmount'>,
  window: Pick<CurrentGoalWindow, 'windowEnd'>,
  currency: string,
  locale?: string,
): string {
  const limit = typedCents(values.limit)
  if (limit === null) return 'Enter a limit to see your plan.'
  const spendable = limit - (typedCents(values.rewardAmount) ?? 0)
  const until = shortDate(addDays(window.windowEnd, -1), locale)
  const reward = values.rewardName.trim() || 'your reward'
  return spendable > 0
    ? `Spend ${money(spendable, currency)} or less until ${until} and there's room for ${reward}.`
    : 'The reward has to cost less than the limit.'
}

/** A past goal's heading, e.g. "Monthly · 1 Nov 2026 – 30 Nov 2026". */
export function goalHeading(goal: Goal): string {
  return `${GOAL_CADENCE_LABELS[goal.cadence]} · ${formatGoalWindow(goal)}`
}

/** The congratulation for a goal that was met. */
export function celebrationText(goal: Goal): string {
  const amount = (cents: number) => money(cents, goal.currency)
  return `You kept your ${goal.cadence} spending under ${amount(goal.limitCents)}, with ${amount(spareCents(goal))} to spare for ${goal.rewardName} (${amount(goal.rewardCents)}).`
}

/** The reward as the entry form's starting values. */
export function rewardExpenseDefaults(goal: Goal): Partial<QuickAddFormValues> {
  return {
    amount: String(fromCents(goal.rewardCents)),
    type: 'expense',
    note: goal.rewardName,
  }
}
