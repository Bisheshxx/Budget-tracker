import type { Control, FieldValues, Path } from 'react-hook-form'
import { TextField } from '@/shared/components/TextField'

export function EmailField<T extends FieldValues & { email: string }>({
  control,
}: {
  control: Control<T>
}) {
  return (
    <TextField
      control={control}
      name={'email' as Path<T>}
      label="Email"
      autoCapitalize="none"
      autoComplete="email"
      keyboardType="email-address"
      textContentType="emailAddress"
      placeholder="you@example.com"
    />
  )
}

export function PasswordField<T extends FieldValues & { password: string }>({
  control,
  isNew = false,
  onSubmit,
}: {
  control: Control<T>
  /** A password being chosen, so the phone offers to make and save one. */
  isNew?: boolean
  onSubmit: () => void
}) {
  return (
    <TextField
      control={control}
      name={'password' as Path<T>}
      label="Password"
      secureTextEntry
      autoCapitalize="none"
      autoComplete={isNew ? 'new-password' : 'current-password'}
      textContentType={isNew ? 'newPassword' : 'password'}
      onSubmitEditing={onSubmit}
    />
  )
}
