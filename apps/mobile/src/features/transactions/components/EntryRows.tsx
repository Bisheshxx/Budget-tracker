import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useEntryAuthors } from '@budget/ledger/households/use-entry-authors'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Card } from '@/components/ui/card'
import { rowDisplay } from '@/features/transactions/utils/activity.util'
import { CategoryAvatar } from '@/shared/components/CategoryIcon'
import { ListRow } from '@/shared/components/ListRow'
import { Money } from '@/shared/components/Money'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

/** A card of entries; pressing one opens it. */
export function EntryRows({
  transactions,
  onOpen,
}: {
  transactions: readonly Transaction[]
  onOpen: (transaction: Transaction) => void
}) {
  const { currency } = useLedgerSettings()
  const { categoryFor } = useCategoryLookup()
  const { authorOf } = useEntryAuthors()

  return (
    <Card className="px-4 py-1">
      {transactions.map((transaction) => {
        const category = categoryFor(transaction.categoryId)
        const row = rowDisplay(transaction, category, authorOf(transaction))
        return (
          <ListRow
            key={transaction.id}
            leading={<CategoryAvatar category={category} />}
            title={row.title}
            subtitle={row.subtitle}
            trailing={
              <Money
                cents={row.cents}
                currency={currency}
                tone={row.tone}
                signed={row.signed}
              />
            }
            onPress={() => onOpen(transaction)}
          />
        )
      })}
    </Card>
  )
}
