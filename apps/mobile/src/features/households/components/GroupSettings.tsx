import { deviceTimeZone } from '@budget/domain/lib/period'
import { CONTRIBUTOR_PERMISSIONS } from '@budget/ledger/households/household.constant'
import { createHouseholdSchema } from '@budget/ledger/households/household.schema'
import { useUpdateHouseholdSettings } from '@budget/ledger/households/use-update-household-settings'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { HouseholdSettingsInput } from '@budget/ledger/households/household.schema'
import type {
  Household,
  HouseholdPermissions,
} from '@budget/domain/types/household.type'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { settingsOf } from '@/features/households/utils/group-form.util'
import { showError } from '@/lib/notify-error'
import { errorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast-store'
import { FormError } from '@/shared/components/FormError'
import { LedgerPreferences } from '@/shared/components/LedgerPreferences'
import { PreferenceRow } from '@/shared/components/PreferenceRow'
import { SectionTitle } from '@/shared/components/SectionTitle'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'
import { SwitchRow } from '@/shared/components/SwitchRow'
import { TextField } from '@/shared/components/TextField'

type Save = (change: Partial<HouseholdSettingsInput>) => Promise<void>

/** A group's settings and what Contributors may do. Its Admin only. */
export function GroupSettings({ household }: { household: Household }) {
  const update = useUpdateHouseholdSettings(household.id)
  const [naming, setNaming] = useState(false)
  const settings = settingsOf(household, deviceTimeZone())
  const save: Save = async (change) => {
    await update.mutateAsync({ ...settings, ...change })
  }

  const setPermission = (name: keyof HouseholdPermissions, value: boolean) => {
    save({ permissions: { ...settings.permissions, [name]: value } }).catch(
      (err: unknown) => showError(err, 'Could not save that'),
    )
  }

  return (
    <>
      <View className="gap-2.5">
        <SectionTitle small title="Group settings" />
        <Card className="px-4 py-1">
          <PreferenceRow
            icon="edit"
            label="Group name"
            value={household.name}
            divider
            onPress={() => setNaming(true)}
          />
          <LedgerPreferences
            settings={settings}
            name={household.name}
            onSave={save}
          />
        </Card>
      </View>
      <View className="gap-2.5">
        <SectionTitle small title="Contributors can" />
        <Card className="gap-4 p-4">
          {CONTRIBUTOR_PERMISSIONS.map(({ name, label, description }) => (
            <SwitchRow
              key={name}
              label={label}
              description={description}
              value={settings.permissions[name]}
              disabled={update.isPending}
              onChange={(value) => setPermission(name, value)}
            />
          ))}
        </Card>
      </View>
      <Sheet open={naming} label="Group name" onClose={() => setNaming(false)}>
        <NameForm name={household.name} onSave={save} />
      </Sheet>
    </>
  )
}

const nameSchema = createHouseholdSchema.pick({ name: true })

function NameForm({ name, onSave }: { name: string; onSave: Save }) {
  const close = useCloseSheet()
  const { control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(nameSchema),
    defaultValues: { name },
  })

  const onSubmit = handleSubmit(async (input) => {
    try {
      await onSave(input)
      showToast(`Saved ${input.name}`)
      close()
    } catch (err) {
      setError('root', { message: errorMessage(err, 'Could not save it') })
    }
  })

  return (
    <>
      <SheetHeader title="Group name" />
      <TextField control={control} name="name" label="Name" />
      <FormError message={formState.errors.root?.message} />
      <Button disabled={formState.isSubmitting} onPress={() => void onSubmit()}>
        <Text>{formState.isSubmitting ? 'Saving…' : 'Save changes'}</Text>
      </Button>
    </>
  )
}
