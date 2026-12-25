import { Pressable, View } from 'react-native'
import type { ReactNode } from 'react'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

/** A row of a card: a circle, a name with a line under it, and what's right. */
export function ListRow({
  leading,
  title,
  subtitle,
  trailing,
  divider = false,
  titleClassName,
  onPress,
}: {
  leading: ReactNode
  title: string
  /** Text, or Texts where part of it is coloured. */
  subtitle?: ReactNode
  trailing?: ReactNode
  /** A hairline under it; leave it off the last row. */
  divider?: boolean
  titleClassName?: string
  /** Makes the row a button. */
  onPress?: () => void
}) {
  return (
    <Pressable
      role={onPress ? 'button' : undefined}
      disabled={!onPress}
      className={cn(
        'flex-row items-center gap-3.5 border-b border-transparent py-2.5',
        divider && 'border-border',
        onPress && 'active:opacity-70',
      )}
      onPress={onPress}
    >
      {leading}
      <View className="flex-1 gap-0.5">
        <Text className={cn('font-semibold', titleClassName)} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
    </Pressable>
  )
}
