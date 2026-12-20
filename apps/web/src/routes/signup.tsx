import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@budget/ledger/auth/auth-context'
import { credentialsSchema } from '@budget/ledger/auth/auth.schema'
import type { CredentialsInput } from '@budget/ledger/auth/auth.schema'
import { GoogleButton } from '#/features/auth/components/GoogleButton'
import { AuthCard } from '#/features/auth/components/AuthCard'
import { EmailField } from '#/features/auth/components/EmailField'
import { CheckEmailNotice } from '#/features/auth/components/CheckEmailNotice'
import { errorMessage } from '#/features/auth/utils/auth.util'
import { useRedirectIfSignedIn } from '#/features/auth/hooks/use-redirect-if-signed-in'
import { PASSWORD_MIN_LENGTH } from '@budget/ledger/auth/auth.constant'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '#/components/ui/form'

export const Route = createFileRoute('/signup')({
  component: SignupPage,
})

function SignupPage() {
  const { signUp } = useAuth()
  useRedirectIfSignedIn()
  // The address a confirmation link went to, once sign-up succeeds.
  const [sentTo, setSentTo] = useState<string | null>(null)
  const form = useForm<CredentialsInput>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values: CredentialsInput) {
    try {
      // Email confirmation is always required: the session arrives when the
      // user opens the emailed link (/confirm-email).
      await signUp(values)
      setSentTo(values.email)
    } catch (err) {
      form.setError('root', { message: errorMessage(err, 'Could not sign up') })
    }
  }

  if (sentTo) {
    return (
      <AuthCard title="Check your email">
        <CheckEmailNotice email={sentTo} />
        <p className="text-sm text-muted-foreground">
          Confirmed already?{' '}
          <Link to="/login" className="underline">
            Log in
          </Link>
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Create your account"
      description="Start staying on top of your cashflow."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          <EmailField control={form.control} />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-baseline justify-between gap-2">
                  <FormLabel>Password</FormLabel>
                  <FormMessage className="mt-0" />
                </div>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  At least {PASSWORD_MIN_LENGTH} characters.
                </FormDescription>
              </FormItem>
            )}
          />
          {form.formState.errors.root && (
            <p className="text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          )}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Creating account…' : 'Sign up'}
          </Button>
        </form>
      </Form>
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">or</span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton />
      <p className="text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/login" className="underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  )
}
