import { onboardingSchema } from '@budget/ledger/profile/profile.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import type {
  OnboardingFormValues,
  OnboardingInput,
} from '@budget/ledger/profile/profile.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { GoalEmailSwitch } from '@/features/profile/components/GoalEmailSwitch'
import { useSaveProfile } from '@/features/profile/hooks/use-save-profile'
import { profileFormValues } from '@/features/profile/utils/profile-form.util'
import { errorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast-store'
import { FormError } from '@/shared/components/FormError'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'
import { TextField } from '@/shared/components/TextField'

export function ProfileSheet({
  profile,
  open,
  onClose,
}: {
  profile: UserProfile
  open: boolean
  onClose: () => void
}) {
  return (
    <Sheet open={open} label="Your profile" onClose={onClose}>
      <SheetHeader title="Your profile" />
      <GoalEmailSwitch />
      <NameForm profile={profile} />
    </Sheet>
  )
}

function NameForm({ profile }: { profile: UserProfile }) {
  const save = useSaveProfile()
  const close = useCloseSheet()
  const { control, handleSubmit, setError, formState } = useForm<
    OnboardingFormValues,
    unknown,
    OnboardingInput
  >({
    resolver: zodResolver(onboardingSchema),
    defaultValues: profileFormValues(profile),
  })

  const onSubmit = handleSubmit(async ({ displayName }) => {
    try {
      await save(profile, { displayName })
      showToast('Changes saved')
      close()
    } catch (err) {
      setError('root', {
        message: errorMessage(err, 'Could not save your changes'),
      })
    }
  })

  return (
    <>
      <TextField
        control={control}
        name="displayName"
        label="Name"
        placeholder="Your name"
        autoComplete="name"
      />
      <FormError message={formState.errors.root?.message} />
      <Button disabled={formState.isSubmitting} onPress={() => void onSubmit()}>
        <Text>{formState.isSubmitting ? 'Saving…' : 'Save changes'}</Text>
      </Button>
    </>
  )
}
