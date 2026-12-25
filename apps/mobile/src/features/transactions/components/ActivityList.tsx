import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useEntryAuthors } from '@budget/ledger/households/use-entry-authors'
import { useTransactionsInfinite } from '@budget/ledger/transactions/use-transactions'
import { useLedger } from '@budget/ledger/use-ledger'
import { useMemo, useState } from 'react'
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  View,
} from 'react-native'
import type { Transaction } from '@budget/domain/types/transaction.type'
import type { TypeFilter } from '@/features/transactions/utils/activity.util'
import { Text } from '@/components/ui/text'
import { ActivityFilters } from '@/features/transactions/components/ActivityFilters'
import { TransactionRow } from '@/features/transactions/components/TransactionRow'
import { TransactionSheet } from '@/features/transactions/components/TransactionSheet'
import {
  emptyMessage,
  listFooter,
  toDaySections,
  toFilters,
} from '@/features/transactions/utils/activity.util'
import { cn } from '@/lib/utils'
import { Money } from '@/shared/components/Money'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { usePullToRefresh } from '@/shared/hooks/use-pull-to-refresh'

/** How long typing must pause before the list searches. */
const SEARCH_DELAY_MS = 300

// A style, not a class: NativeWind doesn't map class names onto SectionList.
const CONTENT_STYLE = { paddingHorizontal: 20, paddingBottom: 48 }

// The Activity list: this Period's entries for the active Household, one card
// per day, loaded a cursor page at a time as the user scrolls (never one big
// fetch). Pressing an entry opens it for editing.
export function ActivityList() {
  const { ledger, today } = useLedger()
  const currency = ledger?.currency ?? 'USD'
  const { categoryFor } = useCategoryLookup()
  const { authorOf } = useEntryAuthors()
  const refresh = usePullToRefresh()
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [search, setSearch] = useState('')
  const [type, setType] = useState<TypeFilter>('all')
  const filters = toFilters(type, useDebouncedValue(search, SEARCH_DELAY_MS))
  const {
    transactions,
    loading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useTransactionsInfinite(filters)

  const sections = useMemo(
    () => toDaySections(transactions, today),
    [transactions, today],
  )
  const footer = listFooter({
    count: transactions.length,
    hasNextPage,
    isFetchingNextPage,
  })

  return (
    <>
      <ActivityFilters
        search={search}
        onSearchChange={setSearch}
        type={type}
        onTypeChange={setType}
      />
      <SectionList<Transaction, (typeof sections)[number]>
        sections={sections}
        keyExtractor={(tx) => tx.id}
        contentContainerStyle={CONTENT_STYLE}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <View className="flex-row items-center justify-between px-1 pb-2 pt-4">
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
        renderItem={({ item, index, section }) => (
          <View
            className={cn(
              'overflow-hidden bg-card',
              index === 0 && 'rounded-t-[22px]',
              index === section.data.length - 1 && 'rounded-b-[22px]',
            )}
          >
            <TransactionRow
              transaction={item}
              category={categoryFor(item.categoryId)}
              currency={currency}
              author={authorOf(item)}
              onPress={() => setEditing(item)}
            />
          </View>
        )}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage()
        }}
        refreshControl={<RefreshControl {...refresh} />}
        ListEmptyComponent={
          <ListMessage>
            {emptyMessage({ loading, isError, filters })}
          </ListMessage>
        }
        ListFooterComponent={<ListFooter state={footer} />}
      />
      <TransactionSheet
        transaction={editing}
        onClose={() => setEditing(null)}
      />
    </>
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
