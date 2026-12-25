import { onboardingSchema } from '@budget/ledger/profile/profile.schema'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useServices } from '@budget/ledger/services-context'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import type {
  OnboardingFormValues,
  OnboardingInput,
} from '@budget/ledger/profile/profile.schema'
import { profileFormValues } from '@/features/profile/utils/profile-form.util'
import { errorMessage } from '@/lib/errors'
import { FormError } from '@/shared/components/FormError'
import {
  CurrencyField,
  PeriodStartField,
} from '@/shared/components/LedgerFields'
import { SaveButton } from '@/shared/components/SaveButton'
import { TextField } from '@/shared/components/TextField'

/** The user's name, and their Personal household's currency and Period. */
export function ProfileForm({ profile }: { profile: UserProfile }) {
  const { profile: profileService } = useServices()
  const { refresh } = useProfile()
  const form = useForm<OnboardingFormValues, unknown, OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: profileFormValues(profile),
  })
  const { control, formState } = form

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await profileService.updateProfile(values)
      await refresh()
      // The saved values become the baseline, so the form reads clean again.
      form.reset(form.getValues(), { keepIsSubmitSuccessful: true })
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not save your changes'),
      })
    }
  })

  return (
    <View className="gap-6">
      <TextField
        control={control}
        name="displayName"
        label="Display name"
        placeholder="How should we greet you?"
        autoComplete="name"
      />
      <CurrencyField
        control={control}
        name="currency"
        description="The currency your personal amounts are shown in."
      />
      <PeriodStartField control={control} name="budgetPeriodStartDay" />
      <FormError message={formState.errors.root?.message} />
      <SaveButton formState={formState} onPress={() => void onSubmit()} />
    </View>
  )
}
