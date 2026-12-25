import { useState } from 'react'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { RecurringList } from '@/features/recurring/components/RecurringList'
import { RecurringSheet } from '@/features/recurring/components/RecurringSheet'
import { Screen } from '@/shared/components/Screen'
import { ScreenHeader } from '@/shared/components/ScreenHeader'

export default function RecurringScreen() {
  const [open, setOpen] = useState<'new' | RecurringTransaction | null>(null)
  return (
    <Screen>
      <ScreenHeader title="Recurring" back />
      <Text variant="muted">
        Posted automatically on the due date. Undo a posting from its
        transaction.
      </Text>
      <RecurringList onOpen={setOpen} />
      <Button variant="outline" onPress={() => setOpen('new')}>
        <Text>New recurring transaction</Text>
      </Button>
      <RecurringSheet open={open} onClose={() => setOpen(null)} />
    </Screen>
  )
}
