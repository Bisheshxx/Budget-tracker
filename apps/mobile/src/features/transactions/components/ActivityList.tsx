import { useTransactionsInfinite } from '@budget/ledger/transactions/use-transactions'
import { useState } from 'react'
import { FlatList, RefreshControl, View } from 'react-native'
import type { ReactNode } from 'react'
import type {
  CategoryFilter,
  ActivityDay,
  TypeFilter,
} from '@/features/transactions/utils/activity.util'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { LoadError } from '@/shared/components/ErrorState'
import { Icon } from '@/shared/components/Icon'
import { SkeletonRows } from '@/shared/components/Skeleton'
import { shortPeriod } from '@/shared/utils/date-text.util'
import { ActivityFilters } from '@/features/transactions/components/ActivityFilters'
import { EntryRows } from '@/features/transactions/components/EntryRows'
import { TransactionSheet } from '@/features/transactions/components/TransactionSheet'
import {
  activityWindow,
  emptyMessage,
  isFiltered,
  toDays,
  toFilters,
} from '@/features/transactions/utils/activity.util'
import { useThemeColors } from '@/lib/use-theme-colors'
import { SCREEN_PADDING, SCREEN_TOP } from '@/shared/components/Screen'
import { useBottomSpace } from '@/shared/hooks/use-bottom-space'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { usePullToRefresh } from '@/shared/hooks/use-pull-to-refresh'
import { money } from '@/shared/utils/money-text.util'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

/** How long typing must pause before the list searches. */
const SEARCH_DELAY_MS = 300
const GAP = 14

// Every entry of the active Household, one card per day, loaded a cursor page
// at a time as the user scrolls (never one big fetch). The screen's header
// and the filters scroll with it. Pressing an entry opens it.
export function ActivityList({
  header,
  category,
  onClearCategory,
}: {
  header: ReactNode
  /** Only one category's spending, over some days; null for everything. */
  category: CategoryFilter | null
  onClearCategory: () => void
}) {
  const { today } = useLedgerSettings()
  const colors = useThemeColors()
  const refresh = usePullToRefresh()
  const paddingBottom = useBottomSpace({ fab: true })
  const [open, setOpen] = useState<Transaction | null>(null)
  const [search, setSearch] = useState('')
  const [type, setType] = useState<TypeFilter>(category ? 'expense' : 'all')
  const filters = toFilters(type, useDebouncedValue(search, SEARCH_DELAY_MS))
  const list = useTransactionsInfinite({
    ...activityWindow(category, today),
    ...filters,
  })

  return (
    <>
      <FlatList
        data={toDays(list.transactions, today)}
        keyExtractor={(day) => day.date}
        contentContainerStyle={{
          gap: GAP,
          paddingHorizontal: SCREEN_PADDING,
          paddingTop: SCREEN_TOP,
          paddingBottom,
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View style={{ gap: GAP }}>
            {header}
            {category ? (
              <CategoryBar filter={category} onClear={onClearCategory} />
            ) : null}
            <ActivityFilters
              search={search}
              onSearchChange={setSearch}
              type={type}
              onTypeChange={setType}
            />
          </View>
        }
        renderItem={({ item }) => <DayCard day={item} onOpen={setOpen} />}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (list.hasNextPage && !list.isFetchingNextPage) list.fetchNextPage()
        }}
        refreshControl={
          <RefreshControl {...refresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <NoEntries
            loading={list.loading}
            isError={list.isError}
            filtered={isFiltered(category, filters)}
          />
        }
        ListFooterComponent={
          list.isFetchingNextPage ? <SkeletonRows count={2} /> : undefined
        }
      />
      <TransactionSheet transaction={open} onClose={() => setOpen(null)} />
    </>
  )
}

function NoEntries({
  loading,
  isError,
  filtered,
}: {
  loading: boolean
  isError: boolean
  filtered: boolean
}) {
  if (loading) return <SkeletonRows count={6} />
  if (isError) return <LoadError />
  return (
    <Text className="my-6 text-center text-muted-foreground">
      {emptyMessage(filtered)}
    </Text>
  )
}

/** Which category and days the list is down to, and the way back. */
function CategoryBar({
  filter,
  onClear,
}: {
  filter: CategoryFilter
  onClear: () => void
}) {
  const { categoryFor } = useCategoryLookup()
  const name = categoryFor(filter.categoryId)?.name ?? 'Uncategorized'
  return (
    <Button
      variant="pill"
      className="shrink self-start"
      aria-label={`Showing ${name}. Show everything`}
      onPress={onClear}
    >
      <Text className="shrink" numberOfLines={1}>
        {name} · {shortPeriod(filter.days)}
      </Text>
      <Icon name="close" size={16} />
    </Button>
  )
}

function DayCard({
  day,
  onOpen,
}: {
  day: ActivityDay
  onOpen: (transaction: Transaction) => void
}) {
  const { currency } = useLedgerSettings()
  return (
    <View className="gap-1.5">
      <View className="flex-row items-center justify-between gap-3 px-1 pt-1">
        <Text variant="label" className="font-bold">
          {day.title}
        </Text>
        <Text variant="label" className="font-bold tabular-nums">
          {money(day.netCents, currency, { signed: true })}
        </Text>
      </View>
      <EntryRows transactions={day.transactions} onOpen={onOpen} />
    </View>
  )
}
