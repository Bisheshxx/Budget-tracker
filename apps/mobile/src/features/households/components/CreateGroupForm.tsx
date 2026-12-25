import { deviceTimeZone } from '@budget/domain/lib/period'
import { createHouseholdSchema } from '@budget/ledger/households/household.schema'
import { useCreateHousehold } from '@budget/ledger/households/use-create-household'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type {
  CreateHouseholdFormValues,
  CreateHouseholdInput,
} from '@budget/ledger/households/household.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { GroupFields } from '@/features/households/components/GroupFields'
import { newGroupValues } from '@/features/households/utils/group-form.util'
import { errorMessage } from '@/lib/errors'
import { FormError } from '@/shared/components/FormError'

/** Create a group; the creator becomes its Admin and it becomes active. */
export function CreateGroupForm({ onCreated }: { onCreated: () => void }) {
  const { profile } = useProfile()
  const createHousehold = useCreateHousehold()
  const form = useForm<
    CreateHouseholdFormValues,
    unknown,
    CreateHouseholdInput
  >({
    resolver: zodResolver(createHouseholdSchema),
    defaultValues: newGroupValues(profile, deviceTimeZone()),
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = form.handleSubmit(async (input) => {
    try {
      await createHousehold.mutateAsync(input)
      onCreated()
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not create the group'),
      })
    }
  })

  return (
    <View className="gap-6">
      <GroupFields control={form.control} />
      <FormError message={errors.root?.message} />
      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>{isSubmitting ? 'Creating…' : 'Create group'}</Text>
      </Button>
    </View>
  )
}
