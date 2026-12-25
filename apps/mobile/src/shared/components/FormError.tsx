import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

/** A form's root error (or any failure line); nothing when there is none. */
export function FormError({
  message,
  className,
}: {
  message: string | null | undefined
  className?: string
}) {
  if (!message) return null
  return (
    <Text
      role="alert"
      className={cn('font-semibold text-[13px] text-expense', className)}
    >
      {message}
    </Text>
  )
}
