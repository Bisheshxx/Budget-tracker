import {
  MAX_START_DAY,
  MIN_START_DAY,
} from '@budget/domain/constants/period.constant'
import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

const DAYS = Array.from({ length: MAX_START_DAY }, (_, i) =>
  String(MIN_START_DAY + i),
)

/** The day a Period starts on (1–28), as a calendar-like grid. */
export function DayOfMonthField({
  value,
  onChange,
  labelId,
}: {
  value: string
  onChange: (day: string) => void
  labelId?: string
}) {
  return (
    <View
      className="flex-row flex-wrap rounded-2xl border border-border bg-card p-2"
      role="radiogroup"
      aria-labelledby={labelId}
    >
      {DAYS.map((day) => (
        <Pressable
          key={day}
          role="radio"
          aria-checked={day === value}
          aria-label={`Day ${day}`}
          className="h-11 items-center justify-center"
          style={{ width: `${100 / 7}%` }}
          onPress={() => onChange(day)}
        >
          <View
            className={cn(
              'h-9 w-9 items-center justify-center rounded-full',
              day === value && 'bg-foreground',
            )}
          >
            <Text
              className={cn(
                'text-sm tabular-nums',
                day === value && 'font-semibold text-background',
              )}
            >
              {day}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  )
}
