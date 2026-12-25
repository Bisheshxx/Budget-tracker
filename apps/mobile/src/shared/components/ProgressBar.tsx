import { View } from 'react-native'

/** A share of a whole, 0 to 1; anything past the end draws as full. */
export function ProgressBar({
  value,
  color,
  height = 6,
}: {
  value: number
  /** The accent when left out. */
  color?: string
  height?: number
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <View
      className="w-full overflow-hidden bg-track"
      style={{ height, borderRadius: height / 2 }}
      aria-hidden
    >
      <View
        className="h-full bg-primary"
        style={{
          width: `${percent}%`,
          ...(color ? { backgroundColor: color } : {}),
        }}
      />
    </View>
  )
}
