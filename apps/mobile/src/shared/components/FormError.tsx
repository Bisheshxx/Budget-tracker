import { Text } from '@/components/ui/text'

/** A form's root error (or any failure line); nothing when there is none. */
export function FormError({ message }: { message: string | null | undefined }) {
  if (!message) return null
  return (
    <Text role="alert" className="text-sm text-destructive">
      {message}
    </Text>
  )
}
