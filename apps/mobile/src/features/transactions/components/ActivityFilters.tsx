import { TRANSACTION_SEARCH_MAX_LENGTH } from '@budget/domain/constants/transactions.constant'
import { View } from 'react-native'
import type { TypeFilter } from '@/features/transactions/utils/activity.util'
import { Input } from '@/components/ui/input'
import { TYPE_FILTERS } from '@/features/transactions/utils/activity.util'
import { Segmented } from '@/shared/components/Segmented'

/** Search and the All / Spent / Income choice above the Activity list. */
export function ActivityFilters({
  search,
  onSearchChange,
  type,
  onTypeChange,
}: {
  search: string
  onSearchChange: (search: string) => void
  type: TypeFilter
  onTypeChange: (type: TypeFilter) => void
}) {
  return (
    <View className="gap-3 px-5 pb-1 pt-3">
      <Input
        aria-label="Search this period's entries"
        placeholder="Search notes and categories"
        value={search}
        onChangeText={onSearchChange}
        maxLength={TRANSACTION_SEARCH_MAX_LENGTH}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
      />
      <Segmented options={TYPE_FILTERS} value={type} onChange={onTypeChange} />
    </View>
  )
}
