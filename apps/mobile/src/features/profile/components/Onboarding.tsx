import { useAuth } from '@budget/ledger/auth/auth-context'
import {
  onboardingSchema,
  resolveDisplayName,
} from '@budget/ledger/profile/profile.schema'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useServices } from '@budget/ledger/services-context'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type {
  OnboardingFormValues,
  OnboardingInput,
} from '@budget/ledger/profile/profile.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { errorMessage } from '@/lib/errors'
import { FormError } from '@/shared/components/FormError'
import { KeyboardScroll } from '@/shared/components/KeyboardScroll'
import {
  CurrencyField,
  PeriodStartField,
} from '@/shared/components/LedgerFields'
import { TextField } from '@/shared/components/TextField'

// First run: name and currency, then the day the Period starts. Finishing
// refreshes the profile, and the signed-in layout moves on to the tabs.
export function Onboarding() {
  const { profile: profileService } = useServices()
  const { session, signOut } = useAuth()
  const { refresh } = useProfile()
  const [step, setStep] = useState<1 | 2>(1)
  const form = useForm<OnboardingFormValues, unknown, OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      currency: 'USD',
      budgetPeriodStartDay: '1',
      displayName: '',
      monthlyBudgetTarget: '',
    },
  })
  const { control, formState } = form

  const next = async () => {
    if (await form.trigger(['displayName', 'currency'])) setStep(2)
  }
  const finish = form.handleSubmit(async (values) => {
    try {
      await profileService.completeOnboarding({
        ...values,
        displayName: resolveDisplayName(
          values.displayName,
          session?.user.email ?? null,
        ),
      })
      await refresh()
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not save your setup'),
      })
    }
  })

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardScroll>
        <View className="gap-2">
          <Text variant="muted">Step {step} of 2</Text>
          <Text variant="h3">
            {step === 1 ? 'Set up your ledger' : 'When does your month start?'}
          </Text>
        </View>
        {step === 1 ? (
          <>
            <TextField
              control={control}
              name="displayName"
              label="Your name (optional)"
              placeholder="How should we greet you?"
              autoComplete="name"
            />
            <CurrencyField control={control} name="currency" />
            <Button onPress={() => void next()}>
              <Text>Continue</Text>
            </Button>
            <Button variant="link" onPress={() => void signOut()}>
              <Text>Sign out</Text>
            </Button>
          </>
        ) : (
          <>
            <Text variant="muted">
              Pick the day you're usually paid. You can change it later.
            </Text>
            <PeriodStartField control={control} name="budgetPeriodStartDay" />
            <FormError message={formState.errors.root?.message} />
            <Button
              disabled={formState.isSubmitting}
              onPress={() => void finish()}
            >
              <Text>{formState.isSubmitting ? 'Saving…' : 'Finish setup'}</Text>
            </Button>
            <Button variant="link" onPress={() => setStep(1)}>
              <Text>Back</Text>
            </Button>
          </>
        )}
      </KeyboardScroll>
    </SafeAreaView>
  )
}
