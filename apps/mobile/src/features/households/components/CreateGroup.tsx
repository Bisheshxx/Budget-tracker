import { deviceTimeZone } from '@budget/domain/lib/period'
import { ordinal } from '@budget/domain/utils/ordinal.util'
import { createHouseholdSchema } from '@budget/ledger/households/household.schema'
import { useCreateHousehold } from '@budget/ledger/households/use-create-household'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type {
  CreateHouseholdFormValues,
  CreateHouseholdInput,
} from '@budget/ledger/households/household.schema'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { newGroupValues } from '@/features/households/utils/group-form.util'
import { errorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast-store'
import { Facts } from '@/shared/components/Facts'
import { FormError } from '@/shared/components/FormError'
import { OptionChips } from '@/shared/components/OptionChips'
import { SheetHeader } from '@/shared/components/Sheet'
import { TextField } from '@/shared/components/TextField'
import { CURRENCY_CHOICES } from '@/shared/constants/currency.constant'

const CURRENCY_OPTIONS = CURRENCY_CHOICES.map(({ code }) => ({
  value: code,
  label: code,
}))

/** Create a group; the creator becomes its Admin and it becomes active. */
export function CreateGroup({ onCreated }: { onCreated: () => void }) {
  const { profile } = useProfile()
  const createHousehold = useCreateHousehold()
  const [initial] = useState(() => newGroupValues(profile, deviceTimeZone()))
  const { control, handleSubmit, setError, formState } = useForm<
    CreateHouseholdFormValues,
    unknown,
    CreateHouseholdInput
  >({
    resolver: zodResolver(createHouseholdSchema),
    defaultValues: initial,
  })
  const { isSubmitting, errors } = formState

  const onSubmit = handleSubmit(async (input) => {
    try {
      await createHousehold.mutateAsync(input)
      showToast(`${input.name} created`)
      onCreated()
    } catch (err) {
      setError('root', {
        message: errorMessage(err, 'Could not create the group'),
      })
    }
  })

  return (
    <>
      <SheetHeader
        title="Create a group"
        description="A shared ledger for a flat, a couple or a trip. You'll be its Admin and can invite people next."
      />
      <TextField
        control={control}
        name="name"
        label="Group name"
        placeholder="e.g. Flat 4B"
      />
      <FormField
        control={control}
        name="currency"
        label="Currency"
        render={(field, labelId) => (
          <OptionChips
            labelId={labelId}
            options={CURRENCY_OPTIONS}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Facts
        facts={[
          {
            label: 'Period starts on',
            value: `The ${ordinal(Number(initial.periodStartDay))}`,
          },
          { label: 'Members can', value: 'Add and edit their own' },
        ]}
      />
      <FormError message={errors.root?.message} />
      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>{isSubmitting ? 'Creating…' : 'Create group'}</Text>
      </Button>
    </>
  )
}
