import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '#/features/auth/contexts/auth-context'
import { newPasswordSchema } from '#/features/auth/schemas/auth.schema'
import { errorMessage } from '#/features/auth/utils/auth.util'
import { AuthCard } from '#/features/auth/components/AuthCard'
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
import type { NewPasswordInput } from '#/features/auth/schemas/auth.schema'
import type { EmailLinkToken } from '#/features/auth/types/auth.type'

const PASSWORD_FIELDS = [
  { name: 'newPassword', label: 'New password' },
  { name: 'confirmPassword', label: 'Confirm new password' },
] as const

// The page the reset email links to. Choosing a new password signs the user
// out everywhere, so they log in again afterwards.
export function ResetPasswordForm({ userId, token }: EmailLinkToken) {
  const { resetPassword } = useAuth()
  const [done, setDone] = useState(false)
  const form = useForm<NewPasswordInput>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  })

  async function onSubmit({ newPassword }: NewPasswordInput) {
    try {
      await resetPassword({ userId, token, newPassword })
      setDone(true)
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not reset your password'),
      })
    }
  }

  const requestNewLink = (
    <p className="text-sm text-muted-foreground">
      Link expired or already used?{' '}
      <Link to="/forgot-password" className="underline">
        Get a new one
      </Link>
    </p>
  )

  if (!userId || !token) {
    return (
      <AuthCard title="Choose a new password">
        <p className="text-sm text-destructive">
          This reset link is incomplete. Open the link from the email again.
        </p>
        {requestNewLink}
      </AuthCard>
    )
  }

  if (done) {
    return (
      <AuthCard title="Password changed">
        <p role="status" className="text-sm">
          Your password has been changed and you've been signed out everywhere.
        </p>
        <Button asChild>
          <Link to="/login">Log in</Link>
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Choose a new password">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          {PASSWORD_FIELDS.map(({ name, label }) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-baseline justify-between gap-2">
                    <FormLabel>{label}</FormLabel>
                    <FormMessage className="mt-0" />
                  </div>
                  <FormControl>
                    <Input
                      type="password"
                      autoComplete="new-password"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          ))}
          {form.formState.errors.root && (
            <p className="text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          )}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Saving…' : 'Change password'}
          </Button>
        </form>
      </Form>
      {requestNewLink}
    </AuthCard>
  )
}
