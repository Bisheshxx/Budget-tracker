import { useCategories } from '@budget/ledger/categories/use-categories'
import { useHouseholds } from '@budget/ledger/households/use-households'
import { useState } from 'react'
import type { Category } from '@budget/domain/types/category.type'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { CategorySheet } from '@/features/categories/components/CategorySheet'
import { CategoryAvatar } from '@/shared/components/CategoryIcon'
import { Icon } from '@/shared/components/Icon'
import { ListRow } from '@/shared/components/ListRow'
import { Screen } from '@/shared/components/Screen'
import { ScreenHeader } from '@/shared/components/ScreenHeader'

// The active Household's categories; the built-in ones can't be changed.
export default function CategoriesScreen() {
  const { categories, isError } = useCategories()
  const { active } = useHouseholds()
  const [open, setOpen] = useState<'new' | Category | null>(null)

  return (
    <Screen>
      <ScreenHeader title="Categories" back>
        <Button variant="pill" onPress={() => setOpen('new')}>
          <Icon name="plus" size={18} />
          <Text>New</Text>
        </Button>
      </ScreenHeader>
      <Text variant="muted" className="-mt-1">
        {isError
          ? "Couldn't load your categories. Pull to try again."
          : `Shared by everyone in ${active?.name ?? 'your household'}. Tap one to rename it or change its icon.`}
      </Text>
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
