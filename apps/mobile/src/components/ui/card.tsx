import { View } from 'react-native'
import type { ComponentProps } from 'react'
import { useShadows } from '@/lib/use-shadows'
import { cn } from '@/lib/utils'

/** A raised white panel; `flat` is the grey one used inside sheets. */
export function Card({
  flat = false,
  className,
  style,
  ...props
}: ComponentProps<typeof View> & { flat?: boolean }) {
  const shadows = useShadows()
  return (
    <View
      className={cn('rounded-[22px]', flat ? 'bg-muted' : 'bg-card', className)}
      style={[flat ? undefined : shadows.card, style]}
      {...props}
    />
  )
}
