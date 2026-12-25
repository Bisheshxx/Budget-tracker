import { TRANSACTION_SEARCH_MAX_LENGTH } from '@budget/domain/constants/transactions.constant'
import { View } from 'react-native'
import type { TypeFilter } from '@/features/transactions/utils/activity.util'
import { Input } from '@/components/ui/input'
import { TYPE_FILTERS } from '@/features/transactions/utils/activity.util'
import { useShadows } from '@/lib/use-shadows'
import { Icon } from '@/shared/components/Icon'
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
  const shadows = useShadows()
  return (
    <>
      <View>
        <Input
          className="border-transparent pl-[46px]"
          style={shadows.card}
          aria-label="Search transactions"
          placeholder="Search notes or categories"
          value={search}
          onChangeText={onSearchChange}
          maxLength={TRANSACTION_SEARCH_MAX_LENGTH}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
        <View className="absolute left-4 top-4" pointerEvents="none">
          <Icon name="search" tone="muted-foreground" />
        </View>
      </View>
      <Segmented
        label="Show"
        options={TYPE_FILTERS}
        value={type}
        onChange={onTypeChange}
      />
    </>
  )
}
