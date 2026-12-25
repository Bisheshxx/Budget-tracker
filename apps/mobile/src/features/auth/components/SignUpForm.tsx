import { useAuth } from '@budget/ledger/auth/auth-context'
import { signUpSchema } from '@budget/ledger/auth/auth.schema'
import { useServices } from '@budget/ledger/services-context'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { SignUpFormInput } from '@budget/ledger/auth/auth.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import {
  EmailField,
  PasswordField,
} from '@/features/auth/components/CredentialFields'
import { PasswordStrength } from '@/features/auth/components/PasswordStrength'
import { errorMessage } from '@/lib/errors'
import { rememberSignUpName } from '@/lib/sign-up-name'
import { FormError } from '@/shared/components/FormError'
import { TextField } from '@/shared/components/TextField'

/** Create an account; it can't be used until the emailed link is opened. */
export function SignUpForm({ onSent }: { onSent: (email: string) => void }) {
  const { signUp } = useAuth()
  const { preferences } = useServices()
  const form = useForm<SignUpFormInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '' },
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = form.handleSubmit(async ({ name, ...credentials }) => {
    try {
      await signUp(credentials)
      rememberSignUpName(preferences, credentials.email, name)
      onSent(credentials.email)
    } catch (err) {
      form.setError('root', { message: errorMessage(err, 'Could not sign up') })
    }
  })

  return (
    <View className="gap-3.5">
      <TextField
        control={form.control}
        name="name"
        label="Name"
        placeholder="Your name"
        autoComplete="name"
        textContentType="name"
      />
      <EmailField control={form.control} placeholder="you@example.com" />
      <PasswordField
        control={form.control}
        isNew
        placeholder="At least 8 characters"
        onSubmit={() => void onSubmit()}
      />
      <PasswordStrength password={form.watch('password')} />
      <FormError message={errors.root?.message} />
      <Button
        className="mt-1.5"
        disabled={isSubmitting}
        onPress={() => void onSubmit()}
      >
        <Text>{isSubmitting ? 'Creating account…' : 'Create account'}</Text>
      </Button>
    </View>
  )
}
