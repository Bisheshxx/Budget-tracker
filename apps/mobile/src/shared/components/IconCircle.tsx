import { View } from 'react-native'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** The grey circle an icon, a symbol or initials sit in. */
export function IconCircle({
  className,
  ...props
}: ComponentProps<typeof View>) {
  return (
    <View
      className={cn(
        'h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted',
        className,
      )}
      {...props}
    />
  )
}
