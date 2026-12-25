import { Pressable, View } from 'react-native'
import type { Category } from '@budget/domain/types/category.type'
import type { Transaction } from '@budget/domain/types/transaction.type'
import { Text } from '@/components/ui/text'
import { rowDisplay } from '@/features/transactions/utils/activity.util'
import { CategoryAvatar } from '@/shared/components/CategoryIcon'
import { Money } from '@/shared/components/Money'

/** One entry; pressing it opens it for editing. */
export function TransactionRow({
  transaction,
  category,
  currency,
  author,
  onPress,
}: {
  transaction: Transaction
  category: Category | null
  currency: string
  /** Who added it, shown in a group; null in a Personal household. */
  author: string | null
  onPress: () => void
}) {
  const row = rowDisplay(transaction, category, author)
  return (
    <Pressable
      role="button"
      className="flex-row items-center gap-3 px-4 py-3 active:bg-accent"
      onPress={onPress}
    >
      <CategoryAvatar category={category} />
      <View className="flex-1">
        <Text className="font-medium" numberOfLines={1}>
          {row.title}
        </Text>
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
        className="font-semibold"
      />
    </Pressable>
  )
}
