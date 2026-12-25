import { deviceTimeZone } from '@budget/domain/lib/period'
import { CONTRIBUTOR_PERMISSIONS } from '@budget/ledger/households/household.constant'
import { householdSettingsSchema } from '@budget/ledger/households/household.schema'
import { useUpdateHouseholdSettings } from '@budget/ledger/households/use-update-household-settings'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { Household } from '@budget/domain/types/household.type'
import type {
  HouseholdSettingsFormValues,
  HouseholdSettingsInput,
} from '@budget/ledger/households/household.schema'
import { Text } from '@/components/ui/text'
import { GroupFields } from '@/features/households/components/GroupFields'
import { groupSettingsValues } from '@/features/households/utils/group-form.util'
import { errorMessage } from '@/lib/errors'
import { FormError } from '@/shared/components/FormError'
import { SaveButton } from '@/shared/components/SaveButton'
import { SwitchRow } from '@/shared/components/SwitchRow'

/** A group's settings and what Contributors may do. Its Admin only. */
export function GroupSettingsForm({ household }: { household: Household }) {
  const updateSettings = useUpdateHouseholdSettings(household.id)
  const form = useForm<
    HouseholdSettingsFormValues,
    unknown,
    HouseholdSettingsInput
  >({
    resolver: zodResolver(householdSettingsSchema),
    defaultValues: groupSettingsValues(household, deviceTimeZone()),
  })
  const { control, formState } = form

  const onSubmit = form.handleSubmit(async (input) => {
    try {
      await updateSettings.mutateAsync(input)
      form.reset(form.getValues(), { keepIsSubmitSuccessful: true })
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not save the group settings'),
      })
    }
  })

  return (
    <View className="gap-6">
      <GroupFields control={control} />
      <View className="gap-4">
        <Text className="text-sm font-medium">Contributors can</Text>
        {CONTRIBUTOR_PERMISSIONS.map((permission) => (
          <Controller
            key={permission.name}
            control={control}
            name={`permissions.${permission.name}`}
            render={({ field }) => (
              <SwitchRow
                label={permission.label}
                description={permission.description}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        ))}
      </View>
      <FormError message={formState.errors.root?.message} />
      <SaveButton formState={formState} onPress={() => void onSubmit()} />
    </View>
  )
}
