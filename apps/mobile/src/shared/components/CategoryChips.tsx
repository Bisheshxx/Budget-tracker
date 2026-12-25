import { useCategories } from '@budget/ledger/categories/use-categories'
import { ScrollView } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { CategoryDot } from '@/shared/components/CategoryDot'

// Pick a category from the active Household's list, as a row of chips.
// '' means Uncategorized (stored as null), like the web's CategoryPicker.
export function CategoryChips({
  value,
  onChange,
  labelId,
  allowNone = true,
}: {
  value: string
  onChange: (categoryId: string) => void
  labelId?: string
  /** Offer Uncategorized; off where a category is required. */
  allowNone?: boolean
}) {
  const { categories } = useCategories()
  const none = { id: '', name: 'Uncategorized', colorHex: null }
  const options: { id: string; name: string; colorHex: string | null }[] = [
    ...(allowNone ? [none] : []),
    ...categories.filter((c) => !(c.isSystem && c.name === 'Uncategorized')),
  ]

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2"
      aria-labelledby={labelId}
    >
      {options.map((category) => (
        <Button
          key={category.id || 'none'}
          size="sm"
          variant={category.id === value ? 'secondary' : 'outline'}
          className={category.id === value ? 'border border-foreground' : ''}
          aria-selected={category.id === value}
          onPress={() => onChange(category.id)}
        >
          <CategoryDot colorHex={category.colorHex} size={8} />
          <Text>{category.name}</Text>
        </Button>
      ))}
    </ScrollView>
  )
}
