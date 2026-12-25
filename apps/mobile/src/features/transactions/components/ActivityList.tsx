import { useTransactionsInfinite } from '@budget/ledger/transactions/use-transactions'
import { useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native'
import type { ReactNode } from 'react'
import type { Transaction } from '@budget/domain/types/transaction.type'
import type {
  ActivityDay,
  TypeFilter,
} from '@/features/transactions/utils/activity.util'
import { Text } from '@/components/ui/text'
import { ActivityFilters } from '@/features/transactions/components/ActivityFilters'
import { EntryRows } from '@/features/transactions/components/EntryRows'
import { TransactionSheet } from '@/features/transactions/components/TransactionSheet'
import {
  allTime,
  emptyMessage,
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
export function ActivityList({ header }: { header: ReactNode }) {
  const { today } = useLedgerSettings()
  const colors = useThemeColors()
  const refresh = usePullToRefresh()
  const paddingBottom = useBottomSpace()
  const [open, setOpen] = useState<Transaction | null>(null)
  const [search, setSearch] = useState('')
  const [type, setType] = useState<TypeFilter>('all')
  const filters = toFilters(type, useDebouncedValue(search, SEARCH_DELAY_MS))
  const list = useTransactionsInfinite({ ...allTime(today), ...filters })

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
          <Text className="my-6 text-center text-muted-foreground">
            {emptyMessage({ ...list, filters })}
          </Text>
        }
        ListFooterComponent={
          list.isFetchingNextPage ? (
            <ActivityIndicator className="py-2" />
          ) : undefined
        }
      />
      <TransactionSheet transaction={open} onClose={() => setOpen(null)} />
    </>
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
