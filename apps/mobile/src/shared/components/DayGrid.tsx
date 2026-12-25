import {
  MAX_START_DAY,
  MIN_START_DAY,
} from '@budget/domain/constants/period.constant'
import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

const DAYS = Array.from(
  { length: MAX_START_DAY - MIN_START_DAY + 1 },
  (_, i) => MIN_START_DAY + i,
)
const WEEKS = [0, 1, 2, 3].map((week) => DAYS.slice(week * 7, week * 7 + 7))

/** The day a Period starts on (1–28), as a calendar-like grid. */
export function DayGrid({
  value,
  onChange,
}: {
  value: number
  onChange: (day: number) => void
}) {
  return (
    <View
      className="gap-1.5"
      role="radiogroup"
      aria-label="Period starts on day"
    >
      {WEEKS.map((week) => (
        <View key={week[0]} className="flex-row gap-1.5">
          {week.map((day) => (
            <Pressable
              key={day}
              role="radio"
              aria-checked={day === value}
              aria-label={`Day ${day}`}
              className={cn(
                'h-11 flex-1 items-center justify-center rounded-xl border active:opacity-70',
                day === value ? 'border-ink bg-ink' : 'border-border bg-muted',
              )}
              onPress={() => onChange(day)}
            >
              <Text
                className={cn(
                  'font-bold text-[14px]',
                  day === value && 'text-ink-foreground',
                )}
              >
                {day}
              </Text>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  )
}
