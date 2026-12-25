import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useEntryAuthors } from '@budget/ledger/households/use-entry-authors'
import { useTransactionsInfinite } from '@budget/ledger/transactions/use-transactions'
import { useLedger } from '@budget/ledger/use-ledger'
import { Link } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { TransactionRow } from '@/features/transactions/components/TransactionRow'
import { TransactionSheet } from '@/features/transactions/components/TransactionSheet'
import { emptyMessage } from '@/features/transactions/utils/activity.util'

const RECENT_COUNT = 5

/** The latest few entries on Home; the Activity tab has them all. */
export function RecentEntries() {
  const { ledger } = useLedger()
  const { categoryFor } = useCategoryLookup()
  const { authorOf } = useEntryAuthors()
  const { transactions, loading, isError } = useTransactionsInfinite()
  const [editing, setEditing] = useState<Transaction | null>(null)
  const recent = transactions.slice(0, RECENT_COUNT)

  return (
    <Card className="gap-1 overflow-hidden">
      <View className="flex-row items-center justify-between px-5">
        <CardTitle>Recent</CardTitle>
        <Link href="/activity" asChild>
          <Button variant="link" size="sm" className="px-0">
            <Text>See all</Text>
          </Button>
        </Link>
      </View>
      {recent.map((tx) => (
        <TransactionRow
          key={tx.id}
          transaction={tx}
          category={categoryFor(tx.categoryId)}
          currency={ledger?.currency ?? 'USD'}
          author={authorOf(tx)}
          onPress={() => setEditing(tx)}
        />
      ))}
      {recent.length === 0 ? (
        <Text variant="muted" className="px-5 py-3">
          {emptyMessage({ loading, isError })}
        </Text>
      ) : null}
      <TransactionSheet
        transaction={editing}
        onClose={() => setEditing(null)}
      />
    </Card>
  )
}
