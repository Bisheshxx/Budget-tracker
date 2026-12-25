import { useTransactionsInfinite } from '@budget/ledger/transactions/use-transactions'
import { useLedger } from '@budget/ledger/use-ledger'
import { useState } from 'react'
import { View } from 'react-native'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { EntryRows } from '@/features/transactions/components/EntryRows'
import { TransactionSheet } from '@/features/transactions/components/TransactionSheet'
import {
  allTime,
  emptyMessage,
} from '@/features/transactions/utils/activity.util'
import { LoadError } from '@/shared/components/ErrorState'
import { SkeletonRows } from '@/shared/components/Skeleton'
import { SectionTitle } from '@/shared/components/SectionTitle'

const RECENT_COUNT = 3

/** The latest few entries on Home; the Activity tab has them all. */
export function RecentEntries({ onSeeAll }: { onSeeAll: () => void }) {
  const { today } = useLedger()
  const { transactions, loading, isError } = useTransactionsInfinite(
    allTime(today),
  )
  const [open, setOpen] = useState<Transaction | null>(null)
  const recent = transactions.slice(0, RECENT_COUNT)

  return (
    <View className="gap-2">
      <SectionTitle title="Recent" action="See all" onAction={onSeeAll} />
      {recent.length > 0 ? (
        <EntryRows transactions={recent} onOpen={setOpen} />
      ) : loading ? (
        <SkeletonRows />
      ) : isError ? (
        <LoadError />
      ) : (
        <Card className="p-[18px]">
          <Text variant="muted">{emptyMessage()}</Text>
        </Card>
      )}
      <TransactionSheet transaction={open} onClose={() => setOpen(null)} />
    </View>
  )
}
