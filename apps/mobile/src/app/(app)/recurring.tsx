import { useState } from 'react'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { RecurringList } from '@/features/recurring/components/RecurringList'
import { RecurringSheet } from '@/features/recurring/components/RecurringSheet'
import { AddButton } from '@/shared/components/AddButton'
import { Screen } from '@/shared/components/Screen'

export default function RecurringScreen() {
  const [open, setOpen] = useState<'new' | RecurringTransaction | null>(null)
  return (
    <Screen
      title="Recurring"
      back
      action={
        <AddButton
          label="Add recurring transaction"
          onPress={() => setOpen('new')}
        />
      }
    >
      <HouseholdSwitcher />
      <RecurringList onOpen={setOpen} />
      <RecurringSheet open={open} onClose={() => setOpen(null)} />
    </Screen>
  )
}
