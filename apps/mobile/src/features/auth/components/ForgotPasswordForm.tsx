import { useAuth } from '@budget/ledger/auth/auth-context'
import { emailSchema } from '@budget/ledger/auth/auth.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { EmailInput } from '@budget/ledger/auth/auth.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { EmailField } from '@/features/auth/components/CredentialFields'
import { errorMessage } from '@/lib/errors'
import { FormError } from '@/shared/components/FormError'

/** Ask for a reset link. Its page, on the web app, sets the new password. */
export function ForgotPasswordForm({
  onSent,
}: {
  onSent: (email: string) => void
}) {
  const { requestPasswordReset } = useAuth()
  const form = useForm<EmailInput>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = form.handleSubmit(async ({ email }) => {
    try {
      await requestPasswordReset(email)
      onSent(email)
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not send the reset email'),
      })
    }
  })

  return (
    <View className="gap-3.5">
      <EmailField control={form.control} />
      <FormError message={errors.root?.message} />
      <Button
        className="mt-1.5"
        disabled={isSubmitting}
        onPress={() => void onSubmit()}
      >
        <Text>{isSubmitting ? 'Sending…' : 'Send reset link'}</Text>
      </Button>
    </View>
  )
}
