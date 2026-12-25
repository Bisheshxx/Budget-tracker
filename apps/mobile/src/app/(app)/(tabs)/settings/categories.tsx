import { useCategories } from '@budget/ledger/categories/use-categories'
import { useHouseholds } from '@budget/ledger/households/use-households'
import { useState } from 'react'
import type { Category } from '@budget/domain/types/category.type'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { CategorySheet } from '@/features/categories/components/CategorySheet'
import { CategoryAvatar } from '@/shared/components/CategoryIcon'
import { LoadError } from '@/shared/components/ErrorState'
import { Fab } from '@/shared/components/Fab'
import { SkeletonRows } from '@/shared/components/Skeleton'
import { Icon } from '@/shared/components/Icon'
import { ListRow } from '@/shared/components/ListRow'
import { Screen } from '@/shared/components/Screen'
import { ScreenHeader } from '@/shared/components/ScreenHeader'

// The active Household's categories; the built-in ones can't be changed.
export default function CategoriesScreen() {
  const { categories, loading, isError } = useCategories()
  const { active } = useHouseholds()
  const [open, setOpen] = useState<'new' | Category | null>(null)

  return (
    <Screen fab={<Fab label="New category" onPress={() => setOpen('new')} />}>
      <ScreenHeader title="Categories" back />
      <Text variant="muted" className="-mt-1">
        Shared by everyone in {active?.name ?? 'your household'}. Tap one to
        rename it or change its icon.
      </Text>
      {loading ? <SkeletonRows count={8} /> : null}
      {isError && categories.length === 0 ? <LoadError /> : null}
      {categories.length > 0 ? (
        <Card className="px-4 py-1">
          {categories.map((category, index) => (
            <ListRow
              key={category.id}
              leading={<CategoryAvatar category={category} colored />}
              title={category.name}
              subtitle={category.isSystem ? 'Built in' : 'Your own'}
              trailing={
                category.isSystem ? null : (
                  <Icon
                    name="chevron-right"
                    size={18}
                    tone="muted-foreground"
                  />
                )
              }
              divider={index < categories.length - 1}
              onPress={category.isSystem ? undefined : () => setOpen(category)}
            />
          ))}
        </Card>
      ) : null}
      <CategorySheet open={open} onClose={() => setOpen(null)} />
    </Screen>
  )
}
