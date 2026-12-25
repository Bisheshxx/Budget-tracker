import { useCategories } from '@budget/ledger/categories/use-categories'
import { View } from 'react-native'
import { CategoryIcon } from '@/shared/components/CategoryIcon'
import { Chip } from '@/shared/components/Chip'

const NONE = { id: '', name: 'Uncategorized', icon: null }

// Pick a category from the active Household's list, as wrapping chips.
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
  const options: { id: string; name: string; icon: string | null }[] = [
    ...(allowNone ? [NONE] : []),
    ...categories.filter((c) => !(c.isSystem && c.name === NONE.name)),
  ]

  return (
    <View
      className="flex-row flex-wrap gap-2"
      role="radiogroup"
      aria-labelledby={labelId}
    >
      {options.map((category) => (
        <Chip
          key={category.id || 'none'}
          label={category.name}
          selected={category.id === value}
          onPress={() => onChange(category.id)}
          icon={(color) => (
            <CategoryIcon name={category.icon} size={16} color={color} />
          )}
        />
      ))}
    </View>
  )
}
