import { Pressable } from 'react-native'
import type { ReactNode } from 'react'
import { Text } from '@/components/ui/text'
import { useThemeColors } from '@/lib/use-theme-colors'
import { cn } from '@/lib/utils'

/** One choice of a small set: outlined, or filled when it is the one. */
export function Chip({
  label,
  selected,
  onPress,
  icon,
  className,
}: {
  label: string
  selected: boolean
  onPress: () => void
  /** Drawn before the label, in the colour the chip's text has. */
  icon?: (color: string) => ReactNode
  className?: string
}) {
  const colors = useThemeColors()
  return (
    <Pressable
      role="radio"
      aria-checked={selected}
      className={cn(
        'h-[38px] flex-row items-center gap-1.5 rounded-full border px-3.5 active:opacity-70',
        selected ? 'border-ink bg-ink' : 'border-border',
        className,
      )}
      onPress={onPress}
    >
      {icon?.(selected ? colors['ink-foreground'] : colors.foreground)}
      <Text
        className={cn(
          'font-semibold text-[13px]',
          selected && 'text-ink-foreground',
        )}
      >
        {label}
      </Text>
    </Pressable>
  )
}
