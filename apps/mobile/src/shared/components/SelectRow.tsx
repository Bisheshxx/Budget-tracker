import { Pressable, View } from 'react-native'
import type { ReactNode } from 'react'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'
import { Icon } from '@/shared/components/Icon'

/** A full-width choice: outlined in the accent, with a tick, when it's the one. */
export function SelectRow({
  leading,
  title,
  subtitle,
  selected,
  onPress,
  className,
}: {
  leading?: ReactNode
  title: string
  subtitle: string
  selected: boolean
  onPress: () => void
  className?: string
}) {
  return (
    <Pressable
      role="radio"
      aria-checked={selected}
      className={cn(
        'flex-row items-center gap-3.5 rounded-[22px] border-2 bg-muted px-4 py-3.5 active:opacity-70',
        selected ? 'border-primary' : 'border-transparent',
        className,
      )}
      onPress={onPress}
    >
      {leading}
      <View className="flex-1 gap-0.5">
        <Text className="font-bold">{title}</Text>
        <Text variant="caption">{subtitle}</Text>
      </View>
      {selected ? <Icon name="check" tone="primary" strokeWidth={2.4} /> : null}
    </Pressable>
  )
}
