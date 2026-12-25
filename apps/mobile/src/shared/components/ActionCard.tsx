import { Pressable } from 'react-native'
import type { IconName } from '@/shared/constants/icon-paths.constant'
import { Text } from '@/components/ui/text'
import { useShadows } from '@/lib/use-shadows'
import { Icon } from '@/shared/components/Icon'

/** One of Home's shortcuts, an icon over its name. */
export function ActionCard({
  icon,
  label,
  onPress,
}: {
  icon: IconName
  label: string
  onPress: () => void
}) {
  const shadows = useShadows()
  return (
    <Pressable
      role="button"
      className="h-[74px] flex-1 items-center justify-center gap-2 rounded-[22px] bg-card active:opacity-70"
      style={shadows.surface}
      onPress={onPress}
    >
      <Icon name={icon} size={22} strokeWidth={1.8} />
      <Text className="font-bold text-[13px]" numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  )
}
