import type { Control, FieldValues, Path } from 'react-hook-form'
import { TextField } from '@/shared/components/TextField'

export function EmailField<T extends FieldValues & { email: string }>({
  control,
  placeholder,
}: {
  control: Control<T>
  placeholder?: string
}) {
  return (
    <TextField
      control={control}
      name={'email' as Path<T>}
      label="Email"
      placeholder={placeholder}
      autoCapitalize="none"
      autoComplete="email"
      autoCorrect={false}
      keyboardType="email-address"
      textContentType="emailAddress"
    />
  )
}

export function PasswordField<T extends FieldValues & { password: string }>({
  control,
  isNew = false,
  placeholder,
  onSubmit,
}: {
  control: Control<T>
  /** A password being chosen, so the phone offers to make and save one. */
  isNew?: boolean
  placeholder?: string
  onSubmit: () => void
}) {
  return (
    <TextField
      control={control}
      name={'password' as Path<T>}
      label="Password"
      placeholder={placeholder}
      secureTextEntry
      autoCapitalize="none"
      autoComplete={isNew ? 'new-password' : 'current-password'}
      textContentType={isNew ? 'newPassword' : 'password'}
      onSubmitEditing={onSubmit}
    />
  )
}
