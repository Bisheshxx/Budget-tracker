import { invalidateTransactionViews } from '@budget/ledger/query-keys'
import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useTransactionsInfinite } from '@budget/ledger/transactions/use-transactions'
import { useLedger } from '@budget/ledger/use-ledger'
import { useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  View,
} from 'react-native'
import type { ReactElement } from 'react'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Text } from '@/components/ui/text'
import { TransactionRow } from '@/features/transactions/components/TransactionRow'
import {
  emptyMessage,
  listFooter,
  toDaySections,
} from '@/features/transactions/utils/activity.util'
import { Money } from '@/shared/components/Money'

// The Activity list: this Period's entries for the active Household, one
// section per day, loaded a cursor page at a time as the user scrolls (never
// one big fetch). Pull to refresh starts again from the first page.
export function ActivityList({ header }: { header: ReactElement }) {
  const { ledger, today } = useLedger()
  const currency = ledger?.currency ?? 'USD'
  const { categoryFor } = useCategoryLookup()
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)
  const {
    transactions,
    loading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useTransactionsInfinite()

  const sections = useMemo(
    () => toDaySections(transactions, today),
    [transactions, today],
  )
  const footer = listFooter({
    count: transactions.length,
    hasNextPage,
    isFetchingNextPage,
  })

  const onRefresh = async () => {
    if (!ledger) return
    setRefreshing(true)
    try {
      await invalidateTransactionViews(queryClient, ledger.householdId)
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <SectionList<Transaction, (typeof sections)[number]>
      sections={sections}
      keyExtractor={(tx) => tx.id}
      contentContainerClassName="pb-28"
      ListHeaderComponent={<View className="gap-4 p-4">{header}</View>}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (
        <View className="flex-row items-center justify-between px-4 pb-1 pt-4">
          <Text variant="muted" className="font-medium">
            {section.title}
          </Text>
          <Money
            cents={section.netCents}
            currency={currency}
            signed
            className="text-sm text-muted-foreground"
          />
        </View>
      )}
      renderItem={({ item }) => (
        <TransactionRow
          transaction={item}
          category={categoryFor(item.categoryId)}
          currency={currency}
        />
      )}
      onEndReachedThreshold={0.5}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) fetchNextPage()
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void onRefresh()}
        />
      }
      ListEmptyComponent={
        <ListMessage>{emptyMessage({ loading, isError })}</ListMessage>
      }
      ListFooterComponent={<ListFooter state={footer} />}
    />
  )
}

function ListFooter({ state }: { state: 'loading' | 'end' | null }) {
  if (state === 'loading') {
    return (
      <View className="flex-row items-center justify-center gap-2 py-4">
        <ActivityIndicator />
        <Text variant="muted">Loading more…</Text>
      </View>
    )
  }
  if (state === 'end') {
    return <ListMessage>That's everything this period.</ListMessage>
  }
  return null
}

function ListMessage({ children }: { children: string }) {
  return (
    <Text variant="muted" className="py-6 text-center">
      {children}
    </Text>
  )
}
