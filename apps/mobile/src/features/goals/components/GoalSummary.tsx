import type { CurrentGoalWindow } from '@budget/domain/types/goal.type'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { rewardsInReach } from '@/features/goals/utils/goal-screen.util'
import { Money } from '@/shared/components/Money'
import { ProgressBar } from '@/shared/components/ProgressBar'
import { money } from '@/shared/utils/money-text.util'

/** What the rewards still within reach add up to. */
export function GoalSummary({
  windows,
}: {
  windows: readonly CurrentGoalWindow[]
}) {
  const { count, totalCents, inReachCents, currency } = rewardsInReach(windows)
  return (
    <Card className="gap-2.5 p-[18px]">
      <Text variant="label" className="font-bold">
        Rewards within reach
      </Text>
      <Money
        cents={inReachCents}
        currency={currency}
        fit
        className="text-[30px]"
      />
      <ProgressBar
        height={8}
        value={totalCents === 0 ? 0 : inReachCents / totalCents}
      />
      <Text variant="caption">
        of {money(totalCents, currency)} ·{' '}
        {count === 1 ? '1 goal' : `${count} goals`}
      </Text>
    </Card>
  )
}
