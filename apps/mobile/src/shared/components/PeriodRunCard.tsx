import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { periodRun } from '@/shared/utils/period-label.util'

/** What the chosen start day means, over the day grid. */
export function PeriodRunCard({
  startDay,
  flat = false,
}: {
  startDay: number
  flat?: boolean
}) {
  return (
    <Card flat={flat} className="gap-1 px-4 py-3.5">
      <Text variant="label" className="font-bold">
        Your Period runs
      </Text>
      <Text className="font-bold text-[17px]">{periodRun(startDay)}</Text>
    </Card>
  )
}
