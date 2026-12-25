import { Pressable } from 'react-native'
import type { IconName } from '@/shared/constants/icon-paths.constant'
import { useKeyboardShown } from '@/lib/use-keyboard-shown'
import { useShadows } from '@/lib/use-shadows'
import { Icon } from '@/shared/components/Icon'
import { FAB_SIZE, useFabBottom } from '@/shared/hooks/use-bottom-space'

/**
 * A screen's main action, floating at the bottom right over the tab bar. Each
 * screen has at most one and decides what it does.
 */
export function Fab({
  label,
  icon = 'plus',
  onPress,
}: {
  /** What it does, for screen readers. */
  label: string
  icon?: IconName
  onPress: () => void
}) {
  const shadows = useShadows()
  const bottom = useFabBottom()
  // Out of the way of whatever is being typed, like the tab bar.
  if (useKeyboardShown()) return null
  return (
    <Pressable
      role="button"
      aria-label={label}
      className="absolute right-5 items-center justify-center rounded-full bg-ink active:opacity-70"
      style={{
        bottom,
        width: FAB_SIZE,
        height: FAB_SIZE,
        ...shadows.floating,
      }}
      onPress={onPress}
    >
      <Icon name={icon} size={24} tone="ink-foreground" />
    </Pressable>
  )
}
