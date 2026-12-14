import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '#/features/auth/contexts/auth-context'
import { emailSchema } from '#/features/auth/schemas/auth.schema'
import { errorMessage } from '#/features/auth/utils/auth.util'
import { AuthCard } from '#/features/auth/components/AuthCard'
import { EmailField } from '#/features/auth/components/EmailField'
import { Button } from '#/components/ui/button'
import { Form } from '#/components/ui/form'
import type { EmailInput } from '#/features/auth/schemas/auth.schema'

// Ask for a reset link. The API answers the same whether or not the account
// exists (so nobody can probe for accounts), and so does this screen.
export function ForgotPasswordForm() {
  const { requestPasswordReset } = useAuth()
  const [sentTo, setSentTo] = useState<string | null>(null)
  const form = useForm<EmailInput>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  })

  async function onSubmit({ email }: EmailInput) {
    try {
      await requestPasswordReset(email)
      setSentTo(email)
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not send the reset email'),
      })
    }
  }

  if (sentTo) {
    return (
      <AuthCard title="Check your email">
        <p role="status" className="text-sm">
          If there's an account for <strong>{sentTo}</strong>, we've sent it a
          link to reset the password. The link works for an hour.
        </p>
        <p className="text-sm text-muted-foreground">
          <Link to="/login" className="underline">
            Back to log in
          </Link>
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter your email and we'll send you a link to choose a new one."
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          <EmailField control={form.control} />
          {form.formState.errors.root && (
            <p className="text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          )}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      </Form>
      <p className="text-sm text-muted-foreground">
        Remembered it?{' '}
        <Link to="/login" className="underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  )
}
