import type { IconName } from '@/shared/constants/icon-paths.constant'
import { Text } from '@/components/ui/text'
import { Icon } from '@/shared/components/Icon'
import { IconCircle } from '@/shared/components/IconCircle'
import { ListRow } from '@/shared/components/ListRow'

/** A setting with its value, which opens where it's changed. */
export function PreferenceRow({
  icon,
  label,
  value,
  divider,
  onPress,
}: {
  icon: IconName
  label: string
  value: string
  divider?: boolean
  onPress: () => void
}) {
  return (
    <ListRow
      leading={
        <IconCircle>
          <Icon name={icon} strokeWidth={1.8} />
        </IconCircle>
      }
      title={label}
      trailing={
        <>
          <Text variant="muted" className="max-w-[40%]" numberOfLines={1}>
            {value}
          </Text>
          <Icon name="chevron-right" size={18} tone="muted-foreground" />
        </>
      }
      divider={divider}
      onPress={onPress}
    />
  )
}
