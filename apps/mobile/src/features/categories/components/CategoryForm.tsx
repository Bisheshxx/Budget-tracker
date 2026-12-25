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
import { showToast } from '@/lib/toast-store'
import { useThemeColors } from '@/lib/use-theme-colors'
import { cn } from '@/lib/utils'
import { CategoryAvatar, CategoryIcon } from '@/shared/components/CategoryIcon'
import { FormError } from '@/shared/components/FormError'
import { useCloseSheet } from '@/shared/components/Sheet'
import { TextField } from '@/shared/components/TextField'

/** Create a category in the active Household, or edit one of its own. */
export function CategoryForm({ category }: { category?: Category }) {
  const { categories } = useCategories()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const close = useCloseSheet()
  const { control, watch, handleSubmit, setError, formState } = useForm<
    CategoryFormValues,
    unknown,
    CategoryCreateInput
  >({
    resolver: zodResolver(categorySchema),
    defaultValues: categoryToFormValues(category),
  })
  const { isSubmitting, errors } = formState

  const onSubmit = handleSubmit(async (input) => {
    if (categoryNameExists(categories, category, input.name)) {
      setError('name', {
        message: `You already have a category called ${input.name}.`,
      })
      return
    }
    try {
      if (category) await updateCategory.mutateAsync({ category, input })
      else await createCategory.mutateAsync(input)
      showToast(category ? `Saved ${input.name}` : `${input.name} added`)
      close()
    } catch (err) {
      setError('root', {
        message: errorMessage(err, 'Could not save the category'),
      })
    }
  })

  return (
    <>
      <View className="items-center gap-2 py-1">
        <CategoryAvatar
          colored
          size={64}
          category={{
            colorHex: watch('colorHex') ?? CATEGORY_COLORS[0],
            icon: watch('icon') ?? null,
          }}
        />
        <Text className="font-bold">
          {watch('name').trim() || 'Category name'}
        </Text>
      </View>
      <TextField
        control={control}
        name="name"
        label="Name"
        placeholder="e.g. Health"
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
      <FormField
        control={control}
        name="colorHex"
        label="Colour"
        render={(field, labelId) => (
          <ColorSwatches
            labelId={labelId}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <FormError message={errors.root?.message} />
      <Button disabled={isSubmitting} onPress={() => void onSubmit()}>
        <Text>{submitLabel(isSubmitting, category !== undefined)}</Text>
      </Button>
    </>
  )
}

function submitLabel(isSubmitting: boolean, isEdit: boolean) {
  if (isSubmitting) return 'Saving…'
  return isEdit ? 'Save changes' : 'Add category'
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
      className="flex-row flex-wrap gap-2.5"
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
            'h-11 w-11 rounded-full border-[3px] active:opacity-70',
            value === hex ? 'border-foreground' : 'border-transparent',
          )}
          style={{ backgroundColor: categoryColor(hex, colorScheme) }}
          onPress={() => onChange(hex)}
        />
      ))}
    </View>
  )
}

const ICONS_PER_ROW = 6
const ICON_ROWS = Array.from(
  { length: Math.ceil(CATEGORY_ICON_NAMES.length / ICONS_PER_ROW) },
  (_, row) =>
    CATEGORY_ICON_NAMES.slice(row * ICONS_PER_ROW, (row + 1) * ICONS_PER_ROW),
)

function IconGrid({ value, onChange, labelId }: PickerProps) {
  const colors = useThemeColors()
  return (
    <View className="gap-2" role="radiogroup" aria-labelledby={labelId}>
      {ICON_ROWS.map((row) => (
        <View key={row[0]} className="flex-row gap-2">
          {row.map((name) => {
            const selected = value === name
            return (
              <Pressable
                key={name}
                role="radio"
                aria-label={name.replaceAll('-', ' ')}
                aria-checked={selected}
                className={cn(
                  'h-12 flex-1 items-center justify-center rounded-full border active:opacity-70',
                  selected ? 'border-ink bg-ink' : 'border-border',
                )}
                onPress={() => onChange(name)}
              >
                <CategoryIcon
                  name={name}
                  color={
                    selected ? colors['ink-foreground'] : colors.foreground
                  }
                />
              </Pressable>
            )
          })}
        </View>
      ))}
    </View>
  )
}
