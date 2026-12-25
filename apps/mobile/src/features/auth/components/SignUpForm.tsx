import { useAuth } from '@budget/ledger/auth/auth-context'
import { credentialsSchema } from '@budget/ledger/auth/auth.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { CredentialsInput } from '@budget/ledger/auth/auth.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import {
  EmailField,
  PasswordField,
} from '@/features/auth/components/CredentialFields'
import { errorMessage } from '@/lib/errors'
import { FormError } from '@/shared/components/FormError'

/** Create an account; it can't be used until the emailed link is opened. */
export function SignUpForm({ onSent }: { onSent: (email: string) => void }) {
  const { signUp } = useAuth()
  const form = useForm<CredentialsInput>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: '', password: '' },
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await signUp(values)
      onSent(values.email)
    } catch (err) {
      form.setError('root', { message: errorMessage(err, 'Could not sign up') })
    }
  })

  return (
    <View className="gap-4">
      <EmailField control={form.control} />
      <PasswordField
        control={form.control}
        isNew
        onSubmit={() => void onSubmit()}
      />
      <FormError message={errors.root?.message} />
      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>{isSubmitting ? 'Creating account…' : 'Create account'}</Text>
      </Button>
    </View>
  )
}
