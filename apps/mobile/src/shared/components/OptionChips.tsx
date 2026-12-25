import { View } from 'react-native'
import { Chip } from '@/shared/components/Chip'

/** Pick one of a small set, as wrapping chips. */
export function OptionChips<T extends string>({
  options,
  value,
  onChange,
  labelId,
}: {
  options: readonly { value: T; label: string }[]
  value: T | null
  onChange: (value: T) => void
  labelId?: string
}) {
  return (
    <View
      className="flex-row flex-wrap gap-2"
      role="radiogroup"
      aria-labelledby={labelId}
    >
      {options.map((option) => (
        <Chip
          key={option.value}
          label={option.label}
          selected={option.value === value}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  )
}
