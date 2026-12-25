import type { GoalCadence } from '@budget/domain/types/goal.type'
import { GOAL_LOOK } from '@/features/goals/utils/goal-screen.util'
import { Icon } from '@/shared/components/Icon'
import { IconCircle } from '@/shared/components/IconCircle'

export function GoalIcon({ cadence }: { cadence: GoalCadence }) {
  return (
    <IconCircle>
      <Icon name={GOAL_LOOK[cadence].icon} strokeWidth={1.8} />
    </IconCircle>
  )
}
