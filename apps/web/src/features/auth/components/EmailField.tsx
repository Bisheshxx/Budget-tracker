import { Input } from '#/components/ui/input'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '#/components/ui/form'
import type { Control, FieldPath } from 'react-hook-form'

// The email input of every auth form (log in, sign up, forgot password).
export function EmailField<TValues extends { email: string }>({
  control,
}: {
  control: Control<TValues>
}) {
  return (
    <FormField
      control={control}
      name={'email' as FieldPath<TValues>}
      render={({ field }) => (
        <FormItem>
          <div className="flex items-baseline justify-between gap-2">
            <FormLabel>Email</FormLabel>
            <FormMessage className="mt-0" />
          </div>
          <FormControl>
            <Input type="email" autoComplete="email" {...field} />
          </FormControl>
        </FormItem>
      )}
    />
  )
}
