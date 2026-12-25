import { useState } from 'react'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import { Text } from '@/components/ui/text'
import { RecurringList } from '@/features/recurring/components/RecurringList'
import { RecurringSheet } from '@/features/recurring/components/RecurringSheet'
import { Fab } from '@/shared/components/Fab'
import { Screen } from '@/shared/components/Screen'
import { ScreenHeader } from '@/shared/components/ScreenHeader'

export default function RecurringScreen() {
  const [open, setOpen] = useState<'new' | RecurringTransaction | null>(null)
  return (
    <Screen
      fab={
        <Fab label="New recurring transaction" onPress={() => setOpen('new')} />
      }
    >
      <ScreenHeader title="Recurring" back />
      <Text variant="muted">
        Posted automatically on the due date. Undo a posting from its
        transaction.
      </Text>
      <RecurringList onOpen={setOpen} />
      <RecurringSheet open={open} onClose={() => setOpen(null)} />
    </Screen>
  )
}
