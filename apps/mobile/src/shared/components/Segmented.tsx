import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { useShadows } from '@/lib/use-shadows'
import { cn } from '@/lib/utils'

/** A segmented control: a few short options, one of them selected. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  /** What is being chosen, for screen readers. */
  label: string
}) {
  const shadows = useShadows()
  return (
    <View
      className="flex-row gap-1 rounded-2xl bg-segment p-1"
      role="radiogroup"
      aria-label={label}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={selected}
            className={cn(
              'h-10 flex-1 items-center justify-center rounded-xl',
              selected && 'bg-segment-active',
            )}
            style={selected ? shadows.segment : undefined}
            onPress={() => onChange(option.value)}
          >
            <Text
              numberOfLines={1}
              className={cn(
                'font-bold text-[14px] text-muted-foreground',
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
