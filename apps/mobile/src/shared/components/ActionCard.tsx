import { Pressable } from 'react-native'
import type { IconName } from '@/shared/constants/icon-paths.constant'
import { Text } from '@/components/ui/text'
import { useShadows } from '@/lib/use-shadows'
import { cn } from '@/lib/utils'
import { Icon } from '@/shared/components/Icon'

/** One of Home's shortcuts, an icon over its name; `filled` is the main one. */
export function ActionCard({
  icon,
  label,
  filled = false,
  onPress,
}: {
  icon: IconName
  label: string
  filled?: boolean
  onPress: () => void
}) {
  const shadows = useShadows()
  return (
    <Pressable
      role="button"
      className={cn(
        'h-[74px] flex-1 items-center justify-center gap-2 rounded-[22px] active:opacity-70',
        filled ? 'bg-ink' : 'bg-card',
      )}
      style={shadows.card}
      onPress={onPress}
    >
      <Icon
        name={icon}
        size={22}
        strokeWidth={1.8}
        tone={filled ? 'ink-foreground' : 'foreground'}
      />
      <Text
        className={cn('font-bold text-[13px]', filled && 'text-ink-foreground')}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  )
}
