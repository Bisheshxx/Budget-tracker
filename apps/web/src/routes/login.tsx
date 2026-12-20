import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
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
import { isDataError } from '@budget/api/data-error'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '#/components/ui/form'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  useRedirectIfSignedIn()
  // Set when the account exists but its email isn't confirmed yet.
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null)
  const form = useForm<CredentialsInput>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values: CredentialsInput) {
    setUnconfirmedEmail(null)
    try {
      await signIn(values)
      await navigate({ to: '/dashboard' })
    } catch (err) {
      if (isDataError(err) && err.reason === 'auth.email-unconfirmed') {
        setUnconfirmedEmail(values.email)
        return
      }
      form.setError('root', { message: errorMessage(err, 'Could not sign in') })
    }
  }

  return (
    <AuthCard title="Log in" description="Welcome back. Enter your details.">
      {unconfirmedEmail && <CheckEmailNotice email={unconfirmedEmail} />}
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
                  <Link
                    to="/forgot-password"
                    className="text-xs text-muted-foreground underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="current-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {form.formState.errors.root && (
            <p className="text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          )}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Logging in…' : 'Log in'}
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
        No account?{' '}
        <Link to="/signup" className="underline">
          Sign up
        </Link>
      </p>
    </AuthCard>
  )
}
