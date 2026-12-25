import { TextInput } from 'react-native'
import type { ComponentProps } from 'react'
import { useThemeColors } from '@/lib/use-theme-colors'
import { cn } from '@/lib/utils'

export function Input({
  className,
  ...props
}: ComponentProps<typeof TextInput>) {
  const colors = useThemeColors()
  return (
    <TextInput
      className={cn(
        'h-[52px] rounded-2xl border border-border bg-card px-4 font-normal text-[15px] text-foreground focus:border-primary',
        props.editable === false && 'opacity-50',
        className,
      )}
      placeholderTextColor={colors['muted-foreground']}
      selectionColor={colors.primary}
      {...props}
    />
  )
}
