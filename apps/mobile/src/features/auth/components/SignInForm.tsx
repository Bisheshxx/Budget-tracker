import { isDataError } from '@budget/api/data-error'
import { useAuth } from '@budget/ledger/auth/auth-context'
import { credentialsSchema } from '@budget/ledger/auth/auth.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { CredentialsInput } from '@budget/ledger/auth/auth.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { CheckEmailNotice } from '@/features/auth/components/CheckEmailNotice'
import {
  EmailField,
  PasswordField,
} from '@/features/auth/components/CredentialFields'
import { errorMessage } from '@/lib/errors'
import { FormError } from '@/shared/components/FormError'

// Email sign-in, validated by the same credentialsSchema as the web form and
// AuthService. Signing in changes the session, and the root navigator moves
// to the app on its own.
export function SignInForm() {
  const { signIn } = useAuth()
  // Set when the account exists but its email isn't confirmed yet.
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null)
  const form = useForm<CredentialsInput>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: '', password: '' },
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    setUnconfirmedEmail(null)
    try {
      await signIn(values)
    } catch (err) {
      if (isDataError(err) && err.reason === 'auth.email-unconfirmed') {
        setUnconfirmedEmail(values.email)
        return
      }
      // DataError messages are the API's problem `detail`, written for users.
      form.setError('root', {
        message: errorMessage(err, 'Could not sign in'),
      })
    }
  })

  return (
    <View className="gap-4">
      {unconfirmedEmail ? <CheckEmailNotice email={unconfirmedEmail} /> : null}
      <EmailField control={form.control} />
      <PasswordField control={form.control} onSubmit={() => void onSubmit()} />
      <FormError message={errors.root?.message} />

      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>{isSubmitting ? 'Signing in…' : 'Sign in'}</Text>
      </Button>
    </View>
  )
}
