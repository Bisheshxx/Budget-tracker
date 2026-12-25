import { View } from 'react-native'
import type { Range } from '@budget/domain/utils/range.util'
import { Text } from '@/components/ui/text'
import { moveRange } from '@/features/reports/utils/report-screen.util'
import { DateField } from '@/shared/components/DateField'

/** The Custom view's first and last day, both included. */
export function RangeFields({
  range,
  today,
  onChange,
}: {
  range: Range
  today: string
  onChange: (range: Range) => void
}) {
  return (
    <View className="flex-row flex-wrap items-center gap-3">
      <Text variant="muted">From</Text>
      <DateField
        value={range.from}
        maximumDate={today}
        onChange={(date) => onChange(moveRange(range, 'from', date))}
      />
      <Text variant="muted">to</Text>
      <DateField
        value={range.to}
        maximumDate={today}
        onChange={(date) => onChange(moveRange(range, 'to', date))}
      />
    </View>
  )
}
