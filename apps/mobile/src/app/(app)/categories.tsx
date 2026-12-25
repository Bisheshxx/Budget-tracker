import { useCategoriesInfinite } from '@budget/ledger/categories/use-categories'
import { useState } from 'react'
import { FlatList, Pressable, RefreshControl, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { Category } from '@budget/domain/types/category.type'
import { Text } from '@/components/ui/text'
import { CategorySheet } from '@/features/categories/components/CategorySheet'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { AddButton } from '@/shared/components/AddButton'
import { CategoryAvatar } from '@/shared/components/CategoryIcon'
import { ScreenHeader } from '@/shared/components/ScreenHeader'
import { usePullToRefresh } from '@/shared/hooks/use-pull-to-refresh'

// The active Household's categories, newest first; the built-in ones can't
// be changed.
export default function CategoriesScreen() {
  const list = useCategoriesInfinite()
  const refresh = usePullToRefresh()
  const [open, setOpen] = useState<'new' | Category | null>(null)

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="gap-3 px-5 pb-3 pt-3">
        <ScreenHeader
          title="Categories"
          back
          action={
            <AddButton label="New category" onPress={() => setOpen('new')} />
          }
        />
        <HouseholdSwitcher />
      </View>
      <FlatList
        data={list.categories}
        keyExtractor={(category) => category.id}
        contentContainerClassName="px-5 pb-12"
        refreshControl={<RefreshControl {...refresh} />}
        renderItem={({ item }) => (
          <CategoryRow category={item} onPress={() => setOpen(item)} />
        )}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (list.hasNextPage && !list.isFetchingNextPage) list.fetchNextPage()
        }}
        ListEmptyComponent={
          <Text variant="muted">
            {list.isError
              ? "Couldn't load your categories. Pull to try again."
              : 'Loading…'}
          </Text>
        }
      />
      <CategorySheet open={open} onClose={() => setOpen(null)} />
    </SafeAreaView>
  )
}

function CategoryRow({
  category,
  onPress,
}: {
  category: Category
  onPress: () => void
}) {
  return (
    <Pressable
      role="button"
      disabled={category.isSystem}
      className="flex-row items-center gap-3 py-2 active:opacity-70"
      onPress={onPress}
    >
      <CategoryAvatar category={category} size={40} />
      <Text className="flex-1" numberOfLines={1}>
        {category.name}
      </Text>
      <Text variant="muted">{category.isSystem ? 'Built in' : 'Edit'}</Text>
    </Pressable>
  )
}
