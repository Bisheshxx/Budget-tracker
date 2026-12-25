import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useEntryAuthors } from '@budget/ledger/households/use-entry-authors'
import { useHouseholds } from '@budget/ledger/households/use-households'
import { postedEntryPermissions } from '@budget/ledger/recurring/posted-permissions'
import { useState } from 'react'
import { View } from 'react-native'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useRemoveEntry } from '@/features/transactions/hooks/use-remove-entry'
import {
  entryFacts,
  entryPermissions,
  rowDisplay,
} from '@/features/transactions/utils/activity.util'
import { CategoryAvatar } from '@/shared/components/CategoryIcon'
import { DeleteButton } from '@/shared/components/DeleteButton'
import { Facts } from '@/shared/components/Facts'
import { Icon } from '@/shared/components/Icon'
import { Money } from '@/shared/components/Money'
import { QuickAddForm } from '@/shared/components/QuickAddForm'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

/** One entry: what it is, and changing or deleting it where that's allowed. */
export function TransactionSheet({
  transaction,
  onClose,
}: {
  /** The entry to show; null when closed. */
  transaction: Transaction | null
  onClose: () => void
}) {
  return (
    <Sheet open={transaction !== null} label="Transaction" onClose={onClose}>
      {transaction ? <Entry transaction={transaction} /> : null}
    </Sheet>
  )
}

function Entry({ transaction }: { transaction: Transaction }) {
  const [editing, setEditing] = useState(false)
  if (!editing) {
    return <Details transaction={transaction} onEdit={() => setEditing(true)} />
  }
  return (
    <>
      <SheetHeader title="Edit transaction" />
      <QuickAddForm transaction={transaction} />
    </>
  )
}

function Details({
  transaction,
  onEdit,
}: {
  transaction: Transaction
  onEdit: () => void
}) {
  const { currency, profileId, today } = useLedgerSettings()
  const { active } = useHouseholds()
  const { categoryFor } = useCategoryLookup()
  const { authorOf } = useEntryAuthors()
  const close = useCloseSheet()
  const { removeEntry, removing } = useRemoveEntry(close)

  const category = categoryFor(transaction.categoryId)
  const author = authorOf(transaction)
  const row = rowDisplay(transaction, category, author)
  const { own, canEdit, canDelete } = entryPermissions(
    transaction,
    profileId,
    postedEntryPermissions(active),
  )

  return (
    <>
      <View className="items-center gap-2 py-2">
        <CategoryAvatar category={category} size={56} />
        <Money
          cents={row.cents}
          currency={currency}
          tone={row.tone}
          signed={row.signed}
          fit
          className="text-[36px]"
        />
        <Text className="text-center font-bold">{row.title}</Text>
        {canEdit ? (
          <Button
            variant="roundFlat"
            className="absolute right-0 top-0"
            aria-label="Edit"
            onPress={onEdit}
          >
            <Icon name="edit" size={18} />
          </Button>
        ) : null}
      </View>
      <Facts
        facts={entryFacts({
          transaction,
          category,
          author,
          today,
          household: active?.name ?? '',
        })}
      />
      <View className="flex-row gap-2.5">
        {canDelete ? (
          <DeleteButton
            label="Delete"
            className="flex-1"
            disabled={removing}
            onPress={() => removeEntry(transaction, own)}
          />
        ) : null}
        <Button className="flex-1" onPress={close}>
          <Text>Done</Text>
        </Button>
      </View>
    </>
  )
}
