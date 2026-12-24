import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
} from '@budget/ledger/categories/use-categories'
import {
  CATEGORY_COLORS,
  DEFAULT_CATEGORY_COLOR,
  categorySchema,
} from '@budget/domain/schemas/category.schema'
import { CategoryIcon } from '#/shared/components/CategoryIcon'
import {
  CATEGORY_COLOR_NAMES,
  CATEGORY_ICON_NAMES,
  isCategoryIconName,
} from '@budget/domain/constants/categories.constant'
import type {
  CategoryCreateInput,
  CategoryFormValues,
} from '@budget/domain/schemas/category.schema'
import type { Category } from '@budget/domain/types/category.type'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '#/components/ui/form'
import { categoryColor } from '#/shared/utils/category-color.util'

function defaultValuesFor(category?: Category): CategoryFormValues {
  if (!category) {
    return {
      name: '',
      colorHex: DEFAULT_CATEGORY_COLOR,
      icon: CATEGORY_ICON_NAMES[0],
    }
  }
  return {
    name: category.name,
    // Stored as a plain string on the domain type, but always one of
    // CATEGORY_COLORS in practice — the create/update schema is the only writer.
    colorHex: category.colorHex as CategoryFormValues['colorHex'],
    // An icon this app doesn't know (e.g. removed from the list) falls back to
    // the default rather than failing validation on a field the user can't see.
    icon: isCategoryIconName(category.icon)
      ? category.icon
      : CATEGORY_ICON_NAMES[0],
  }
}

function categoryNameExists(
  categories: Category[],
  category: Category | undefined,
  name: string,
): boolean {
  const normalizedName = name.trim().toLowerCase()
  return categories.some(
    (c) => c.id !== category?.id && c.name.toLowerCase() === normalizedName,
  )
}

function submitLabel(isSubmitting: boolean, isEdit: boolean): string {
  if (isSubmitting) return 'Saving…'
  return isEdit ? 'Save changes' : 'Create category'
}

// Create or edit a user category. On create success it hands the new category
// back so callers can re-open quick-add with it pre-selected.
export function CategoryCreateForm({
  category,
  onSuccess,
  onCancel,
}: {
  category?: Category
  onSuccess: (category: Category) => void
  onCancel: () => void
}) {
  const { categories } = useCategories()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const isEdit = !!category

  const form = useForm<CategoryFormValues, unknown, CategoryCreateInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: defaultValuesFor(category),
  })
  const { control, handleSubmit, formState, setError, watch } = form

  async function onSubmit(values: CategoryCreateInput) {
    // Avoid a unique-constraint error and silent duplicates: if the name already
    // exists among available categories, surface it rather than creating a dupe.
    if (categoryNameExists(categories, category, values.name)) {
      setError('name', { message: 'A category with this name already exists' })
      return
    }
    try {
      const saved = category
        ? await updateCategory.mutateAsync({ category, input: values })
        : await createCategory.mutateAsync(values)
      onSuccess(saved)
    } catch (err) {
      setError('root', {
        message:
          err instanceof Error ? err.message : 'Could not save the category',
      })
    }
  }

  const previewColor = watch('colorHex')
  const previewIcon = watch('icon')
  const previewName = watch('name')

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-5"
      >
        <CategoryPreview
          colorHex={previewColor}
          icon={previewIcon ?? null}
          name={previewName}
        />

        <FormField
          control={control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-baseline justify-between gap-2">
                <FormLabel>Name</FormLabel>
                <FormMessage className="mt-0" />
              </div>
              <FormControl>
                <Input autoFocus placeholder="e.g. Groceries" {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="colorHex"
          render={({ field }) => <ColorField field={field} />}
        />

        <FormField
          control={control}
          name="icon"
          render={({ field }) => <IconField field={field} />}
        />

        {formState.errors.root && (
          <p className="text-sm text-destructive">
            {formState.errors.root.message}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={formState.isSubmitting}>
            {submitLabel(formState.isSubmitting, isEdit)}
          </Button>
        </div>
      </form>
    </Form>
  )
}

function CategoryPreview({
  colorHex,
  icon,
  name,
}: {
  colorHex: CategoryFormValues['colorHex']
  icon: string | null
  name: unknown
}) {
  return (
    <div className="flex items-center gap-2 rounded-md border p-3">
      <span
        className="size-4 shrink-0 rounded-full"
        style={{ backgroundColor: categoryColor(colorHex) }}
      />
      <CategoryIcon name={icon} className="size-4" />
      {typeof name === 'string' && name ? (
        <span className="text-sm">{name}</span>
      ) : (
        <span className="text-sm text-muted-foreground">Preview</span>
      )}
    </div>
  )
}

function selectedColorClass(selected: boolean): string {
  return selected ? 'border-foreground scale-110' : 'border-transparent'
}

function selectedIconClass(selected: boolean): string {
  return selected
    ? 'border-foreground bg-accent'
    : 'border-input hover:bg-accent/50'
}

function ColorField({
  field,
}: {
  field: {
    value: unknown
    onChange: (value: string) => void
  }
}) {
  return (
    <FormItem>
      <FormLabel>Color</FormLabel>
      <FormControl>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={CATEGORY_COLOR_NAMES[color]}
              aria-pressed={field.value === color}
              onClick={() => field.onChange(color)}
              className={cn(
                'size-7 rounded-full border-2 transition-transform',
                selectedColorClass(field.value === color),
              )}
              style={{ backgroundColor: categoryColor(color) }}
            />
          ))}
        </div>
      </FormControl>
    </FormItem>
  )
}

function IconField({
  field,
}: {
  field: {
    value: unknown
    onChange: (value: string) => void
  }
}) {
  return (
    <FormItem>
      <FormLabel>Icon</FormLabel>
      <FormControl>
        <div className="grid grid-cols-8 gap-2">
          {CATEGORY_ICON_NAMES.map((iconName) => (
            <button
              key={iconName}
              type="button"
              aria-label={iconName}
              aria-pressed={field.value === iconName}
              onClick={() => field.onChange(iconName)}
              className={cn(
                'flex items-center justify-center rounded-md border p-2 transition-colors',
                selectedIconClass(field.value === iconName),
              )}
            >
              <CategoryIcon name={iconName} className="size-4" />
            </button>
          ))}
        </div>
      </FormControl>
    </FormItem>
  )
}
