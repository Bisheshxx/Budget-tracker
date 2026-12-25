import { View } from 'react-native'
import { cn } from '@/lib/utils'

/** A share of a whole, 0 to 1; anything past the end draws as full. */
export function ProgressBar({
  value,
  color,
  className,
}: {
  value: number
  /** A category's colour; the accent when left out. */
  color?: string
  className?: string
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <View className="h-2 overflow-hidden rounded-full bg-track" aria-hidden>
      <View
        className={cn('h-full rounded-full bg-primary', className)}
        style={{
          width: `${percent}%`,
          ...(color ? { backgroundColor: color } : {}),
        }}
      />
    </View>
  )
}
