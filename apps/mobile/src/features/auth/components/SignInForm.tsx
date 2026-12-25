import { isDataError } from '@budget/api/data-error'
import { useAuth } from '@budget/ledger/auth/auth-context'
import { credentialsSchema } from '@budget/ledger/auth/auth.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { CredentialsInput } from '@budget/ledger/auth/auth.schema'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'

// Email sign-in, validated by the same credentialsSchema as the web form and
// AuthService. Signing in changes the session, and the root navigator moves
// to the app on its own.
export function SignInForm() {
  const { signIn, resendConfirmation } = useAuth()
  // Set when the account exists but its email isn't confirmed yet.
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null)
  const [resent, setResent] = useState(false)
  const form = useForm<CredentialsInput>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: '', password: '' },
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = form.handleSubmit(async (values) => {
    setUnconfirmedEmail(null)
    setResent(false)
    try {
      await signIn(values)
    } catch (err) {
      if (isDataError(err) && err.reason === 'auth.email-unconfirmed') {
        setUnconfirmedEmail(values.email)
        return
      }
      // DataError messages are the API's problem `detail`, written for users.
      form.setError('root', {
        message:
          err instanceof Error && err.message
            ? err.message
            : 'Could not sign in',
      })
    }
  })

  return (
    <View className="gap-4">
      {unconfirmedEmail ? (
        <View className="gap-2 rounded-md border border-border bg-card p-3">
          <Text className="text-sm">
            Confirm your email first: we sent a link to {unconfirmedEmail}.
          </Text>
          <Button
            variant="outline"
            size="sm"
            disabled={resent}
            onPress={() => {
              void resendConfirmation(unconfirmedEmail).then(() =>
                setResent(true),
              )
            }}
          >
            <Text>{resent ? 'Sent' : 'Send the link again'}</Text>
          </Button>
        </View>
      ) : null}

      <FormField
        control={form.control}
        name="email"
        label="Email"
        render={(field, labelId) => (
          <Input
            aria-labelledby={labelId}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            placeholder="you@example.com"
          />
        )}
      />
      <FormField
        control={form.control}
        name="password"
        label="Password"
        render={(field, labelId) => (
          <Input
            aria-labelledby={labelId}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            onSubmitEditing={() => void onSubmit()}
          />
        )}
      />

      {errors.root?.message ? (
        <Text className="text-sm text-destructive">{errors.root.message}</Text>
      ) : null}

      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>{isSubmitting ? 'Signing in…' : 'Sign in'}</Text>
      </Button>
    </View>
  )
}
