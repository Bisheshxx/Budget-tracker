import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

/** A segmented control: a few short options, one of them selected. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  labelId,
}: {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  labelId?: string
}) {
  return (
    <View
      className="flex-row rounded-full bg-track p-1"
      role="radiogroup"
      aria-labelledby={labelId}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={selected}
            className={cn(
              'h-10 flex-1 items-center justify-center rounded-full px-2',
              selected && 'bg-card',
            )}
            onPress={() => onChange(option.value)}
          >
            <Text
              numberOfLines={1}
              className={cn(
                'text-sm font-medium text-muted-foreground',
                selected && 'text-primary',
              )}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
