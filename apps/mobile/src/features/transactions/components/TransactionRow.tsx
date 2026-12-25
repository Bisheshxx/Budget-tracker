import { View } from 'react-native'
import type { Category } from '@budget/domain/types/category.type'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Text } from '@/components/ui/text'
import { rowDisplay } from '@/features/transactions/utils/activity.util'
import { CategoryDot } from '@/shared/components/CategoryDot'
import { Money } from '@/shared/components/Money'

export function TransactionRow({
  transaction,
  category,
  currency,
}: {
  transaction: Transaction
  category: Category | null
  currency: string
}) {
  const row = rowDisplay(transaction, category)
  return (
    <View className="flex-row items-center gap-3 px-4 py-3">
      <CategoryDot colorHex={category?.colorHex} />
      <View className="flex-1">
        <Text numberOfLines={1}>{row.title}</Text>
        {row.subtitle ? (
          <Text variant="muted" numberOfLines={1}>
            {row.subtitle}
          </Text>
        ) : null}
      </View>
      <Money
        cents={row.cents}
        currency={currency}
        tone={row.tone}
        signed={row.signed}
      />
    </View>
  )
}
