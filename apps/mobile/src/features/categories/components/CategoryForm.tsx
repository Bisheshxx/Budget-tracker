import {
  CATEGORY_COLOR_NAMES,
  CATEGORY_COLORS,
  CATEGORY_ICON_NAMES,
} from '@budget/domain/constants/categories.constant'
import { categorySchema } from '@budget/domain/schemas/category.schema'
import {
  categoryNameExists,
  categoryToFormValues,
} from '@budget/ledger/categories/category-form.util'
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
} from '@budget/ledger/categories/use-categories'
import { zodResolver } from '@hookform/resolvers/zod'
import { useColorScheme } from 'nativewind'
import { useForm } from 'react-hook-form'
import { Pressable, View } from 'react-native'
import type {
  CategoryCreateInput,
  CategoryFormValues,
} from '@budget/domain/schemas/category.schema'
import type { Category } from '@budget/domain/types/category.type'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { errorMessage } from '@/lib/errors'
import { categoryColor } from '@/lib/theme'
import { useThemeColors } from '@/lib/use-theme-colors'
import { cn } from '@/lib/utils'
import { CategoryAvatar, CategoryIcon } from '@/shared/components/CategoryIcon'
import { FormError } from '@/shared/components/FormError'
import { TextField } from '@/shared/components/TextField'

/** Create a category in the active Household, or edit one of its own. */
export function CategoryForm({
  category,
  onDone,
}: {
  category?: Category
  onDone: () => void
}) {
  const { categories } = useCategories()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const form = useForm<CategoryFormValues, unknown, CategoryCreateInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: categoryToFormValues(category),
  })
  const { control, formState } = form
  const colorHex = form.watch('colorHex') ?? CATEGORY_COLORS[0]
  const icon = form.watch('icon') ?? null

  const onSubmit = form.handleSubmit(async (input) => {
    if (categoryNameExists(categories, category, input.name)) {
      form.setError('name', {
        message: 'A category with this name already exists',
      })
      return
    }
    try {
      if (category) await updateCategory.mutateAsync({ category, input })
      else await createCategory.mutateAsync(input)
      onDone()
    } catch (err) {
      form.setError('root', {
        message: errorMessage(err, 'Could not save the category'),
      })
    }
  })

  return (
    <View className="gap-6">
      <View className="items-center">
        <CategoryAvatar category={{ colorHex, icon }} size={72} />
      </View>
      <TextField
        control={control}
        name="name"
        label="Name"
        placeholder="e.g. Groceries"
      />
      <FormField
        control={control}
        name="colorHex"
        label="Color"
        render={(field, labelId) => (
          <ColorSwatches
            labelId={labelId}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <FormField
        control={control}
        name="icon"
        label="Icon"
        render={(field, labelId) => (
          <IconGrid
            labelId={labelId}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <FormError message={formState.errors.root?.message} />
      <Button disabled={formState.isSubmitting} onPress={() => void onSubmit()}>
        <Text>{formState.isSubmitting ? 'Saving…' : 'Save category'}</Text>
      </Button>
    </View>
  )
}

interface PickerProps {
  value: string | undefined
  onChange: (value: string) => void
  labelId: string
}

function ColorSwatches({ value, onChange, labelId }: PickerProps) {
  const { colorScheme } = useColorScheme()
  return (
    <View
      className="flex-row flex-wrap gap-2"
      role="radiogroup"
      aria-labelledby={labelId}
    >
      {CATEGORY_COLORS.map((hex) => (
        <Pressable
          key={hex}
          role="radio"
          aria-label={CATEGORY_COLOR_NAMES[hex]}
          aria-checked={value === hex}
          className={cn(
            'h-11 w-11 items-center justify-center rounded-full border-2 border-transparent',
            value === hex && 'border-foreground',
          )}
          onPress={() => onChange(hex)}
        >
          <View
            className="h-8 w-8 rounded-full"
            style={{ backgroundColor: categoryColor(hex, colorScheme) }}
          />
        </Pressable>
      ))}
    </View>
  )
}

function IconGrid({ value, onChange, labelId }: PickerProps) {
  const colors = useThemeColors()
  return (
    <View
      className="flex-row flex-wrap gap-2"
      role="radiogroup"
      aria-labelledby={labelId}
    >
      {CATEGORY_ICON_NAMES.map((name) => (
        <Pressable
          key={name}
          role="radio"
          aria-label={name.replaceAll('-', ' ')}
          aria-checked={value === name}
          className={cn(
            'h-11 w-11 items-center justify-center rounded-xl border border-border bg-card',
            value === name && 'border-foreground bg-accent',
          )}
          onPress={() => onChange(name)}
        >
          <CategoryIcon name={name} color={colors.foreground} />
        </Pressable>
      ))}
    </View>
  )
}
