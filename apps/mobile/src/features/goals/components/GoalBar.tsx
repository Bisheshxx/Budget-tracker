import type { Goal } from '@budget/domain/types/goal.type'
import { GOAL_LOOK, goalView } from '@/features/goals/utils/goal-screen.util'
import { useThemeColors } from '@/lib/use-theme-colors'
import { ProgressBar } from '@/shared/components/ProgressBar'

/** The share of the limit already spent; red once the reward is out of reach. */
export function GoalBar({ goal, height }: { goal: Goal; height: number }) {
  const colors = useThemeColors()
  const { progress, over } = goalView(goal)
  return (
    <ProgressBar
      height={height}
      value={progress}
      color={colors[over ? 'expense' : GOAL_LOOK[goal.cadence].tone]}
    />
  )
}
