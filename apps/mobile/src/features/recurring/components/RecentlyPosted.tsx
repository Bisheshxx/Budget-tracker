import { useHouseholds } from '@budget/ledger/households/use-households'
import { postedEntryPermissions } from '@budget/ledger/recurring/posted-permissions'
import {
  useRecentlyPosted,
  useUndoOccurrence,
} from '@budget/ledger/recurring/use-recurring'
import { useLedger } from '@budget/ledger/use-ledger'
import { useState } from 'react'
import { View } from 'react-native'
import type { RecentlyPostedItem } from '@budget/api/recurring/IRecurringTransactionRepository'
import type { PostedEntryPermissions } from '@budget/ledger/recurring/posted-permissions'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { postedLine } from '@/features/recurring/utils/recurring-screen.util'
import { confirmAction } from '@/lib/dialogs'
import { Money } from '@/shared/components/Money'
import { QuickAddForm } from '@/shared/components/QuickAddForm'
import { Sheet } from '@/shared/components/Sheet'

// Recurring occurrences the server auto-posted this Period, with Edit and
// Undo for people allowed to do them. Absent while nothing has posted.
export function RecentlyPosted() {
  const { items } = useRecentlyPosted()
  const { ledger } = useLedger()
  const { active } = useHouseholds()
  const permissions = postedEntryPermissions(active)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const undo = useUndoOccurrence()

  if (items.length === 0) return null

  const askUndo = (item: RecentlyPostedItem) =>
    confirmAction({
      title: `Undo ${item.recurringTransaction.name}?`,
      description:
        "This deletes the transaction it posted. It won't post again for this date unless you edit the template.",
      confirm: 'Undo',
      failure: 'Could not undo this',
      run: () => undo.mutateAsync(item.occurrence),
    })

  return (
    <Card>
      <CardContent className="gap-4">
        <CardTitle>Recently posted</CardTitle>
        {items.map((item) => (
          <PostedRow
            key={item.occurrence.id}
            item={item}
            currency={ledger?.currency ?? 'USD'}
            permissions={permissions}
            onEdit={() => setEditing(item.transaction)}
            onUndo={() => askUndo(item)}
          />
        ))}
      </CardContent>
      <Sheet
        open={editing !== null}
        title="Edit transaction"
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <QuickAddForm
            transaction={editing}
            submitLabel="Save changes"
            onDone={() => setEditing(null)}
          />
        ) : null}
      </Sheet>
    </Card>
  )
}

function PostedRow({
  item,
  currency,
  permissions,
  onEdit,
  onUndo,
}: {
  item: RecentlyPostedItem
  currency: string
  permissions: PostedEntryPermissions
  onEdit: () => void
  onUndo: () => void
}) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1">
          <Text className="font-medium" numberOfLines={1}>
            {item.recurringTransaction.name}
          </Text>
          <Text variant="muted" numberOfLines={1}>
            {postedLine(item)}
          </Text>
        </View>
        <Money
          cents={item.transaction.amountCents}
          currency={currency}
          tone={item.recurringTransaction.kind}
        />
      </View>
      <View className="flex-row gap-2">
        {permissions.canEdit ? (
          <Button variant="secondary" size="sm" onPress={onEdit}>
            <Text>Edit</Text>
          </Button>
        ) : null}
        {permissions.canUndo ? (
          <Button variant="secondary" size="sm" onPress={onUndo}>
            <Text>Undo</Text>
          </Button>
        ) : null}
      </View>
    </View>
  )
}
