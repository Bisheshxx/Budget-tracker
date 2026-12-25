import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

/** Pick one of a small set, as wrapping chips (the web's select menu). */
export function OptionChips({
  options,
  value,
  onChange,
  labelId,
}: {
  options: readonly { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  labelId?: string
}) {
  return (
    <View
      className="flex-row flex-wrap gap-2"
      role="radiogroup"
      aria-labelledby={labelId}
    >
      {options.map((option) => (
        <Button
          key={option.value}
          size="sm"
          role="radio"
          aria-checked={option.value === value}
          variant={option.value === value ? 'default' : 'outline'}
          onPress={() => onChange(option.value)}
        >
          <Text>{option.label}</Text>
        </Button>
      ))}
    </View>
  )
}
